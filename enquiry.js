// POST /api/enquiry  { session_id, consent:true, enquiry:{...} }  -> { ok, ref }
// The visitor presses "Send" on a review card; only then is anything stored or emailed.
import { json, sameOrigin, readJson, UUID_RE, ipHash, db, rateAllow, validateEnquiry, newRef, esc, WHATSAPP } from '../_lib/core.js';
import { sendEmail } from '../_lib/notify.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  let body;
  try { body = await readJson(request); } catch (e) { return json({ error: e.message }, e.status || 400); }
  const sessionId = String(body.session_id || '');
  if (!UUID_RE.test(sessionId)) return json({ error: 'invalid_request' }, 400);
  if (body.consent !== true) return json({ error: 'consent_required' }, 400);

  const { enquiry: e, problems } = validateEnquiry(body.enquiry);
  if (problems.length) return json({ error: 'invalid_fields', fields: problems }, 400);

  const ip = await ipHash(request, env);
  if (!(await rateAllow(env, 'enq:' + ip, 5, 3600))) return json({ error: 'rate_limited' }, 429);

  const d = db(env);
  let convo = null;
  if (d.enabled) {
    try { convo = (await d.req(`/rest/v1/ai_conversations?session_id=eq.${sessionId}&select=messages,user_message_count&limit=1`))?.[0] || null; }
    catch (err) { console.warn('convo lookup failed', err.message); }
  }
  // Real enquiries only arrive from a chat that exists (blocks blind form-spam against this endpoint).
  if (d.enabled && !convo) return json({ error: 'no_conversation' }, 400);

  const ref = newRef();
  const row = {
    name: e.name, phone: e.phone, email: e.email, organisation: e.organisation, country: e.country,
    service: e.service,
    message: `[${ref}] [via HILLAXX AI chat] ${e.project_summary}` + (e.preferred_contact ? `\nPreferred contact: ${e.preferred_contact}` : ''),
    budget: e.budget, timeline: e.timeline, consent: true, source: 'hillaxx-ai',
  };

  let saved = false, emailed = false;
  if (d.enabled) {
    try { await d.req('/rest/v1/enquiries', { method: 'POST', body: row, prefer: 'return=minimal' }); saved = true; }
    catch (err) { console.error('enquiry insert failed', err.message, err.detail || ''); }
    try { await d.req(`/rest/v1/ai_conversations?session_id=eq.${sessionId}`, { method: 'PATCH', body: { enquiry_ref: ref }, prefer: 'return=minimal' }); } catch { /* non-fatal */ }
  }

  const rowsHtml = [['Reference', ref], ['Name', e.name], ['Phone / WhatsApp', e.phone], ['Email', e.email || '-'], ['Organisation', e.organisation || '-'],
    ['Country', e.country || '-'], ['Service', e.service], ['Budget', e.budget || '-'], ['Timeline', e.timeline || '-'], ['Preferred contact', e.preferred_contact || '-'], ['Project', e.project_summary]]
    .map(([k, v]) => `<tr><td style="padding:6px 10px;border:1px solid #d8e0ea;background:#f5f7fb;font-weight:bold;vertical-align:top">${esc(k)}</td><td style="padding:6px 10px;border:1px solid #d8e0ea">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const waDigits = e.phone.replace(/\D/g, '');
  const tail = (convo?.messages || []).slice(-8).map(m => `<p style="margin:3px 0"><b>${m.role === 'user' ? 'Visitor' : 'AI'}:</b> ${esc(m.content).replace(/\n/g, '<br>')}</p>`).join('');
  try {
    await sendEmail(env, {
      subject: `NEW ENQUIRY ${ref}: ${e.service} (${e.name})`,
      replyTo: e.email || undefined,
      html: `<div style="font-family:Arial,sans-serif;max-width:640px;color:#10233b"><h2 style="margin:0 0 8px;color:#07182f">New enquiry via HILLAXX AI</h2>
<p>${saved ? 'Saved to your enquiries table.' : '<b style="color:#b42318">Could not be saved to the database. This email is the only record, so please keep it.</b>'}</p>
<table style="border-collapse:collapse;width:100%">${rowsHtml}</table>
<p><a href="https://wa.me/${waDigits}">Reply on WhatsApp</a></p>${tail ? `<details><summary>Recent chat</summary>${tail}</details>` : ''}</div>`,
      text: `New enquiry ${ref}\nName: ${e.name}\nPhone: ${e.phone}\nEmail: ${e.email || '-'}\nService: ${e.service}\nProject: ${e.project_summary}\nSaved to database: ${saved}`,
    });
    emailed = true;
  } catch (err) { console.error('enquiry email failed', err.message, err.detail || ''); }

  // Honest result: only report success if the team can actually see it.
  if (!saved && !emailed) return json({ ok: false, error: 'not_received', whatsapp: WHATSAPP }, 502);
  return json({ ok: true, ref });
}

export const onRequest = () => json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
