// POST /api/close { session_id } - called by the widget after ~10 minutes of inactivity.
// Sends the owner the AI summary of that conversation (once). The scheduled /api/digest is the safety net.
import { json, sameOrigin, readJson, UUID_RE, ipHash, db, rateAllow } from '../_lib/core.js';
import { notifyConversation } from '../_lib/notify.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  let body;
  try { body = await readJson(request, 2000); } catch (e) { return json({ error: e.message }, e.status || 400); }
  const sessionId = String(body.session_id || '');
  if (!UUID_RE.test(sessionId)) return json({ error: 'invalid_request' }, 400);
  if (!(await rateAllow(env, 'close:' + (await ipHash(request, env)), 8, 600))) return json({ error: 'rate_limited' }, 429);

  const d = db(env);
  if (!d.enabled) return json({ status: 'disabled' }, 202);
  let row;
  try { row = (await d.req(`/rest/v1/ai_conversations?session_id=eq.${sessionId}&notified_at=is.null&select=*&limit=1`))?.[0]; }
  catch (e) { return json({ error: 'lookup_failed' }, 502); }
  if (!row) return json({ status: 'nothing_to_send' }, 202);
  if (Date.now() - Date.parse(row.last_activity_at) < 5 * 60 * 1000) return json({ status: 'too_soon' }, 202);

  const job = notifyConversation(env, row).catch(e => console.error('close job', e.message));
  if (typeof context.waitUntil === 'function') context.waitUntil(job); else await job;
  return json({ status: 'queued' }, 202);
}

export const onRequest = () => json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
