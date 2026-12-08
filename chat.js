// POST /api/chat  { session_id, message, page }  ->  { reply, enquiry_draft|null }
import { json, sameOrigin, readJson, UUID_RE, cleanText, ipHash, db, rateAllow, validateEnquiry } from '../_lib/core.js';
import { SYSTEM_PROMPT, TOOLS, callClaude, normaliseHistory } from '../_lib/ai.js';
import { validateReply } from '../_lib/guard.js';

const MAX_USER_MESSAGES = 40;   // per conversation
const HISTORY_LIMIT = 24;       // messages sent to the model

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  let body;
  try { body = await readJson(request); } catch (e) { return json({ error: e.message }, e.status || 400); }

  const sessionId = String(body.session_id || '');
  const message = cleanText(body.message, 1000);
  const page = cleanText(body.page, 120);
  if (!UUID_RE.test(sessionId) || !message) return json({ error: 'invalid_request' }, 400);
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'unavailable' }, 503);

  const ip = await ipHash(request, env);
  if (!(await rateAllow(env, 'chat:' + ip, 25, 600)) || !(await rateAllow(env, 'chat:all', 800, 3600))) {
    return json({ error: 'rate_limited' }, 429);
  }

  const d = db(env);
  let stored = [], count = 0;
  if (d.enabled) {
    try {
      const rows = await d.req(`/rest/v1/ai_conversations?session_id=eq.${sessionId}&select=messages,user_message_count&limit=1`);
      if (rows?.[0]) { stored = Array.isArray(rows[0].messages) ? rows[0].messages : []; count = rows[0].user_message_count || 0; }
    } catch (e) { console.warn('history load failed', e.message); }
  }
  if (count >= MAX_USER_MESSAGES) return json({ error: 'conversation_limit' }, 429);

  const history = normaliseHistory(stored.slice(-HISTORY_LIMIT));
  const messages = normaliseHistory([...history, { role: 'user', content: message }]);

  let ai;
  try { ai = await callClaude(env, { system: SYSTEM_PROMPT, messages, tools: TOOLS, maxTokens: 600 }); }
  catch (e) { console.error('claude error', e.message, e.detail || ''); return json({ error: 'ai_unavailable' }, 502); }

  const text = (ai.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
  const toolUse = (ai.content || []).find(b => b.type === 'tool_use' && b.name === 'prepare_enquiry');

  let draft = null, extra = '';
  if (toolUse) {
    const { enquiry, problems } = validateEnquiry(toolUse.input);
    if (problems.length) extra = `Before I can prepare your summary, please check your ${problems.join(', ')}.`;
    else draft = enquiry;
  }

  const userTexts = [...history.filter(m => m.role === 'user').map(m => m.content), message];
  let { reply, flagged } = validateReply([text, extra].filter(Boolean).join('\n\n') ||
    (draft ? 'I have prepared your enquiry summary below. Please review it, tick the consent box and press "Send enquiry" when you are happy with it.' : ''), userTexts);
  if (flagged) console.warn('reply flagged:', flagged);
  if (draft && flagged) draft = null; // never attach a card to a replaced answer

  if (d.enabled) {
    const nowIso = new Date().toISOString();
    const nextMsgs = [...stored, { role: 'user', content: message, ts: nowIso },
      { role: 'assistant', content: reply + (draft ? '\n[Enquiry summary shown to visitor for review]' : ''), ts: nowIso }].slice(-80);
    try {
      await d.req('/rest/v1/ai_conversations?on_conflict=session_id', {
        method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
        body: { session_id: sessionId, messages: nextMsgs, user_message_count: count + 1, page, last_activity_at: nowIso, notified_at: null, ip_hash: ip },
      });
    } catch (e) { console.warn('history save failed', e.message); }
  }
  return json({ reply, enquiry_draft: draft });
}

export const onRequest = () => json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
