// POST /api/digest  (Authorization: Bearer <DIGEST_TOKEN>)
// Sends summaries for conversations idle for 15+ minutes, then purges old records. Run on a schedule
// (see .github/workflows/hillaxx-ai-digest.yml). Not callable from browsers without the token.
import { json, db, timingSafeEqual } from '../_lib/core.js';
import { notifyConversation } from '../_lib/notify.js';

export async function onRequestPost({ request, env }) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.DIGEST_TOKEN || !timingSafeEqual(token, env.DIGEST_TOKEN)) return json({ error: 'unauthorized' }, 401);
  const d = db(env);
  if (!d.enabled) return json({ error: 'database_not_configured' }, 503);

  const cutoff = encodeURIComponent(new Date(Date.now() - 15 * 60 * 1000).toISOString());
  let rows = [];
  try { rows = await d.req(`/rest/v1/ai_conversations?notified_at=is.null&last_activity_at=lt.${cutoff}&select=*&order=last_activity_at.asc&limit=15`) || []; }
  catch (e) { return json({ error: 'lookup_failed' }, 502); }

  const result = { found: rows.length, sent: 0, skipped: 0, failed: 0 };
  for (const row of rows) {
    const r = await notifyConversation(env, row).catch(() => 'failed');
    if (r === 'sent') result.sent++; else if (r === 'failed') result.failed++; else result.skipped++;
  }
  try { await d.rpc('ai_purge_old', {}); } catch (e) { console.warn('purge failed', e.message); }
  return json(result);
}

export const onRequest = () => json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
