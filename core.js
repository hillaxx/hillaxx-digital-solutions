// Shared helpers for the HILLAXX AI Pages Functions. No secrets live in this file.

const DEFAULT_SUPABASE_URL = 'https://vzaltymgmkqhrtiyicjz.supabase.co';
export const OWNER_DEFAULT = 'hillaryk171@gmail.com';
export const WHATSAPP = '+254 746 064 990';

export function json(obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extra,
    },
  });
}

/** Browser requests only: the Origin header must match the host serving this function. */
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

export async function readJson(request, maxChars = 12000) {
  const text = await request.text();
  if (text.length > maxChars) { const e = new Error('too_large'); e.status = 413; throw e; }
  try { const v = JSON.parse(text); if (v && typeof v === 'object') return v; } catch { /* fallthrough */ }
  const e = new Error('bad_json'); e.status = 400; throw e;
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function cleanText(v, max) {
  if (typeof v !== 'string') return '';
  // strip control characters except newline/tab, collapse runaway whitespace
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/[ \t]{3,}/g, '  ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export async function ipHash(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown';
  const data = new TextEncoder().encode(ip + '|' + (env.RATE_SALT || 'hillaxx-ai'));
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].slice(0, 10).map(b => b.toString(16).padStart(2, '0')).join('');
}

/** Minimal Supabase REST client using the SERVER-SIDE key from Cloudflare secrets. */
export function db(env) {
  const base = (env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
  const key = env.SUPABASE_SERVICE_ROLE_KEY || '';
  async function req(path, { method = 'GET', body, prefer } = {}) {
    const headers = { apikey: key, 'content-type': 'application/json' };
    if (key.startsWith('eyJ')) headers.authorization = 'Bearer ' + key; // legacy JWT keys only
    if (prefer) headers.prefer = prefer;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: ctl.signal });
      const text = await r.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON body */ }
      if (!r.ok) { const e = new Error('supabase_' + r.status); e.status = r.status; e.detail = text.slice(0, 300); throw e; }
      return data;
    } finally { clearTimeout(timer); }
  }
  return { enabled: !!key, req, rpc: (name, args) => req('/rest/v1/rpc/' + name, { method: 'POST', body: args }) };
}

/** Returns true if the request is allowed. Fails OPEN if the limiter itself is unavailable. */
export async function rateAllow(env, key, limit, windowSeconds) {
  const d = db(env);
  if (!d.enabled) return true;
  try {
    const ok = await d.rpc('ai_rate_hit', { p_key: key, p_limit: limit, p_window_seconds: windowSeconds });
    return ok !== false;
  } catch (e) { console.warn('rate limiter unavailable', e.message); return true; }
}

export function newRef() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return 'HX-' + d + '-' + [...bytes].map(b => alphabet[b % alphabet.length]).join('');
}

export function timingSafeEqual(a, b) {
  a = String(a || ''); b = String(b || '');
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

// ---- enquiry field validation (used by BOTH /api/chat and /api/enquiry) ----
const PHONE_RE = /^[+()\d\s-]{6,25}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEnquiry(src) {
  const e = {
    name: cleanText(src?.name, 80),
    phone: cleanText(src?.phone, 25),
    email: cleanText(src?.email, 120),
    organisation: cleanText(src?.organisation, 120),
    country: cleanText(src?.country, 60),
    service: cleanText(src?.service, 120),
    project_summary: cleanText(src?.project_summary, 1200),
    budget: cleanText(src?.budget, 80),
    timeline: cleanText(src?.timeline, 80),
    preferred_contact: cleanText(src?.preferred_contact, 40),
  };
  const problems = [];
  if (e.name.length < 2) problems.push('name');
  if (!PHONE_RE.test(e.phone) || e.phone.replace(/\D/g, '').length < 7) problems.push('phone/WhatsApp number');
  if (e.email && !EMAIL_RE.test(e.email)) problems.push('email address');
  if (!e.service) problems.push('service');
  if (e.project_summary.length < 10) problems.push('project description');
  return { enquiry: e, problems };
}
