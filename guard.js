// Output validation. The assistant may only state prices that exist in the approved knowledge base
// (or that the visitor typed themselves). Anything else is replaced with a safe fallback.
import { KB_NUMBERS } from './knowledge.js';
import { WHATSAPP, OWNER_DEFAULT } from './core.js';

const AMOUNT_PATTERNS = [
  /(?:KSh|KES|Ksh|Kshs|US\$|USD|\$)\s?(\d[\d,]*(?:\.\d+)?)/gi,
  /(\d[\d,]*(?:\.\d+)?)\s?(?:KSh|KES|Kshs|shillings|bob|USD|dollars)\b/gi,
  /\b(\d{1,3})\s?[kK]\b/g, // "15k"
];

const norm = n => n.replace(/,/g, '');

export function amountsIn(text) {
  const out = new Set();
  for (const re of AMOUNT_PATTERNS) {
    for (const m of String(text).matchAll(re)) {
      const n = norm(m[1]);
      out.add(re === AMOUNT_PATTERNS[2] ? String(Number(n) * 1000) : n);
    }
  }
  return out;
}

/** @returns {{ok:boolean, bad:string[]}} */
export function checkPrices(reply, userTexts = []) {
  const allowed = new Set(KB_NUMBERS);
  for (const t of userTexts) for (const m of String(t).matchAll(/\d[\d,]*(?:\.\d+)?/g)) allowed.add(norm(m[0]));
  const bad = [...amountsIn(reply)].filter(n => !allowed.has(n));
  return { ok: bad.length === 0, bad };
}

const SECRET_RE = /(sk-ant-[\w-]{10,}|eyJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{10,}|sb_secret_[\w-]+|re_[A-Za-z0-9]{20,}|service[_ -]?role)/i;

export const SAFE_PRICE_FALLBACK =
  `I want to be accurate with pricing, so please check the published prices on our service pages, or ask the team directly on WhatsApp ${WHATSAPP} or at ${OWNER_DEFAULT}. I can also help you choose a package.`;
export const SAFE_GENERIC_FALLBACK =
  `I'm not able to answer that reliably. Please contact the Hillaxx team on WhatsApp ${WHATSAPP} or ${OWNER_DEFAULT}.`;

export function validateReply(reply, userTexts) {
  if (!reply || !reply.trim()) return { reply: SAFE_GENERIC_FALLBACK, flagged: 'empty' };
  if (SECRET_RE.test(reply)) return { reply: SAFE_GENERIC_FALLBACK, flagged: 'secret_pattern' };
  const p = checkPrices(reply, userTexts);
  if (!p.ok) return { reply: SAFE_PRICE_FALLBACK, flagged: 'unverified_amount:' + p.bad.join(',') };
  return { reply: reply.trim().slice(0, 2500), flagged: null };
}
