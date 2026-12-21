// Sign-in with a one-time email code (no passwords), sessions, and rate limits.
//
// - Codes: 6 random digits, valid 10 minutes, 5 tries, stored only as a keyed hash.
// - We never say whether an email is on file (same answer either way).
// - Emails are stored only as keyed hashes, never in plain text.
// - Sessions: signed tokens that list the customer's own RepairDesk ids.

import { RULES } from './config.js';
import { b64url, unb64url, hmac, safeEqual, randomDigits, normEmail, utf8 } from './util.js';

const hex = (u8) => [...u8].map((b) => b.toString(16).padStart(2, '0')).join('');
export const emailKey = async (secret, email) => hex(await hmac(secret, 'email:' + normEmail(email))).slice(0, 32);

// Returns true if allowed, false if over the limit.
export async function rateLimit(store, key, max, windowMs) {
  const n = await store.incr('rl:' + key, windowMs);
  return n <= max;
}

export async function requestCode({ store, rd, email, ip, secret, sendCode }) {
  const ek = await emailKey(secret, email);
  const okEmail = await rateLimit(store, `code-email:${ek}`, 3, 15 * 60 * 1000);
  const okIp = await rateLimit(store, `code-ip:${ip}`, 10, 60 * 60 * 1000);
  if (!okEmail || !okIp) return { limited: true };
  const customers = await rd.findCustomersByEmail(email);
  if (!customers.length) return { sent: false }; // caller still shows the same message
  const code = randomDigits(6);
  await store.put(`otp:${ek}`, {
    h: b64url(await hmac(secret, `otp:${ek}:${code}`)),
    attempts: 0,
    cids: customers.map((c) => c.id),
  }, RULES.otpTtlMs);
  await sendCode({ to: normEmail(email), code, firstName: customers[0].firstName });
  return { sent: true };
}

export async function verifyCode({ store, email, code, ip, secret, now = Date.now() }) {
  if (!(await rateLimit(store, `verify-ip:${ip}`, 20, 60 * 60 * 1000))) return { ok: false, limited: true };
  const ek = await emailKey(secret, email);
  const rec = await store.get(`otp:${ek}`);
  if (!rec) return { ok: false };
  rec.attempts += 1;
  if (rec.attempts > RULES.otpMaxAttempts) { await store.delete(`otp:${ek}`); return { ok: false }; }
  const given = b64url(await hmac(secret, `otp:${ek}:${String(code).trim()}`));
  if (!safeEqual(given, rec.h)) {
    if (rec.attempts >= RULES.otpMaxAttempts) await store.delete(`otp:${ek}`);
    else await store.put(`otp:${ek}`, rec, RULES.otpTtlMs); // keeps attempts; window restarts but tries are capped
    return { ok: false };
  }
  await store.delete(`otp:${ek}`); // one use only
  return { ok: true, token: await makeSession(secret, rec.cids, now) };
}

export async function makeSession(secret, cids, now = Date.now()) {
  const body = b64url(utf8(JSON.stringify({ v: 1, cids, exp: now + RULES.sessionTtlMs })));
  return body + '.' + b64url(await hmac(secret, 'session:' + body));
}

export async function readSession(secret, token, now = Date.now()) {
  if (!token || typeof token !== 'string' || token.length > 2000) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const want = b64url(await hmac(secret, 'session:' + body));
  if (!safeEqual(want, sig)) return null;
  try {
    const s = JSON.parse(new TextDecoder().decode(unb64url(body)));
    if (s.v !== 1 || !Array.isArray(s.cids) || !(s.exp > now)) return null;
    return s;
  } catch { return null; }
}
