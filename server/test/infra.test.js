import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeD1, setup, TUE_10AM } from './helpers.js';
import { SqlStore } from '../src/store.js';
import { RepairDeskClient } from '../src/repairdesk/client.js';
import { generateVapidKeys, encryptPayload, sendPush } from '../src/push.js';
import { b64url, unb64url, utf8, concat } from '../src/util.js';
import { pushToCustomer } from '../src/notifier.js';
import { isOpen, pickupLine } from '../src/hours.js';

test('RepairDesk client refuses anything but GET, before any network call', async () => {
  let calls = 0;
  const c = new RepairDeskClient({ apiKey: 'SECRET123', fetchImpl: async () => { calls++; return new Response('{}'); } });
  for (const m of ['POST', 'PUT', 'PATCH', 'DELETE']) await assert.rejects(c.request(m, '/tickets'), /read-only/);
  await assert.rejects(c.get('/settings/delete-everything'), /allowlist/);
  assert.equal(calls, 0);
});

test('RepairDesk client never shows the API key in errors', async () => {
  const c = new RepairDeskClient({ apiKey: 'SECRET123', fetchImpl: async (url) => { throw new Error('failed ' + url); } });
  await assert.rejects(c.get('/tickets'), (e) => !e.message.includes('SECRET123') && e.message.includes('[hidden]'));
});

test('Database store (Cloudflare D1 style) saves, expires, lists and counts', async () => {
  let now = 1000;
  const s = new SqlStore(fakeD1(), () => now);
  await s.put('a:1', { x: 1 });
  await s.put('a:2', { x: 2 }, 50);
  await s.put('b:1', 'z');
  assert.deepEqual(await s.get('a:1'), { x: 1 });
  assert.equal((await s.list('a:')).length, 2);
  now = 2000;
  assert.equal(await s.get('a:2'), null);
  assert.equal(await s.incr('n', 100), 1);
  assert.equal(await s.incr('n', 100), 2);
  now = 2200;
  assert.equal(await s.incr('n', 100), 1, 'counter resets after its window');
});

test('Shop hours: open/closed and pickup wording in Torrance time', () => {
  assert.equal(isOpen(new Date(TUE_10AM)), true);
  assert.equal(pickupLine(new Date(TUE_10AM)), 'Open today until 8 PM');
  const sun7pm = Date.parse('2026-12-28T03:00:00Z'); // Sun Dec 27, 7 PM
  assert.equal(isOpen(new Date(sun7pm)), false);
  assert.equal(pickupLine(new Date(sun7pm)), 'Opens tomorrow at 9 AM');
});

// Decrypt like a browser would, to prove the push encryption is right.
async function browserDecrypt(body, uaKeys, authSecret) {
  const salt = body.slice(0, 16), idlen = body[20], asPub = body.slice(21, 21 + idlen), cipher = body.slice(21 + idlen);
  const uaPubRaw = new Uint8Array(await crypto.subtle.exportKey('raw', uaKeys.publicKey));
  const asKey = await crypto.subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: asKey }, uaKeys.privateKey, 256));
  const hk = async (s, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: s, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
  const ikm = await hk(authSecret, ecdh, concat(utf8('WebPush: info\0'), uaPubRaw, asPub), 32);
  const cek = await hk(salt, ikm, utf8('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hk(salt, ikm, utf8('Content-Encoding: nonce\0'), 12);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), cipher));
  assert.equal(plain.at(-1), 2);
  return new TextDecoder().decode(plain.slice(0, -1));
}

async function fakeBrowserSubscription() {
  const ua = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const auth = crypto.getRandomValues(new Uint8Array(16));
  const sub = { endpoint: 'https://push.example.com/send/abc', keys: { p256dh: b64url(new Uint8Array(await crypto.subtle.exportKey('raw', ua.publicKey))), auth: b64url(auth) } };
  return { ua, auth, sub };
}

test('Push notification: encrypted so only the customer\'s device can read it', async () => {
  const { ua, auth, sub } = await fakeBrowserSubscription();
  const msg = JSON.stringify({ title: 'Your iPhone 14 Pro is ready!' });
  const body = await encryptPayload(sub, msg);
  assert.equal(await browserDecrypt(body, ua, auth), msg);
});

test('Push notification: signed with our VAPID key; expired devices are removed', async () => {
  const vapid = { ...(await generateVapidKeys()), subject: 'mailto:info@phoneelectrik.com' };
  const { sub } = await fakeBrowserSubscription();
  let seen;
  const r = await sendPush(sub, { title: 'x' }, vapid, async (url, init) => { seen = init; return new Response(null, { status: 201 }); });
  assert.equal(r.ok, true);
  const [, jwt, k] = seen.headers.authorization.match(/^vapid t=(\S+), k=(\S+)$/);
  assert.equal(k, vapid.publicKey);
  const [h, c, sig] = jwt.split('.');
  const pub = await crypto.subtle.importKey('raw', unb64url(vapid.publicKey), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, unb64url(sig), utf8(`${h}.${c}`)));
  assert.equal(JSON.parse(new TextDecoder().decode(unb64url(c))).aud, 'https://push.example.com');

  const s = setup();
  await s.store.put('push:c1:dev1', sub);
  const n = await pushToCustomer({ store: s.store, vapid, cid: 'c1', message: { title: 'x' }, fetchImpl: async () => new Response(null, { status: 410 }) });
  assert.equal(n, 0);
  assert.equal(await s.store.get('push:c1:dev1'), null);
});
