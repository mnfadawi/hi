import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.js';

const NEVER = ['PRIVATE', 'staffNotes', 'costPrice', 'assignedTech', 'internal', 'Supplier', 'rude'];
const assertNoSecrets = (obj) => {
  const s = JSON.stringify(obj);
  for (const w of NEVER) assert.ok(!s.includes(w), `leaked "${w}" in ${s}`);
};

test('Quick Status: ticket + last name works, shows only the 4 allowed things', async () => {
  const { call } = setup();
  const r = await call('POST', '/api/status', { ticket: 'T-10482', lastName: 'garcia' });
  assert.equal(r.status, 200);
  const rep = r.body.repairs[0];
  assert.deepEqual(Object.keys(rep).sort(), ['device', 'headline', 'paid', 'repair', 'status', 'step', 'ticket', 'tone']);
  assert.equal(rep.device, 'iPhone 14 Pro');
  assert.equal(rep.paid, false);
  assertNoSecrets(r.body);
});

test('Quick Status: ticket number written different ways, names with accents/apostrophes', async () => {
  const { call } = setup();
  for (const t of ['T-10482', 't10482', '#10482', '10482']) assert.equal((await call('POST', '/api/status', { ticket: t, lastName: 'Garcia' })).status, 200);
  assert.equal((await call('POST', '/api/status', { ticket: 'T-10501', lastName: 'nunez' })).status, 200);
  assert.equal((await call('POST', '/api/status', { ticket: 'T-10490', lastName: 'oneil' })).status, 200);
});

test('Quick Status: ticket + last 4 of phone works', async () => {
  const { call } = setup();
  assert.equal((await call('POST', '/api/status', { ticket: 'T-10482', phoneLast4: '1234' })).status, 200);
});

test('Quick Status: wrong details, or ticket alone, get the same "not found"', async () => {
  const { call } = setup();
  const a = await call('POST', '/api/status', { ticket: 'T-10482', lastName: 'Smith' });
  const b = await call('POST', '/api/status', { ticket: 'T-99999', lastName: 'Garcia' });
  const c = await call('POST', '/api/status', { ticket: 'T-10482' });
  const d = await call('POST', '/api/status', { ticket: 'T-10482', phoneLast4: '9999' });
  const e = await call('POST', '/api/status', { lastName: 'Garcia' });
  for (const r of [a, b, c, d, e]) { assert.equal(r.status, 404); assert.equal(r.body.error, a.body.error); }
});

test('Quick Status: name alone or phone alone never works, and phone+name is OFF until the owner approves', async () => {
  const { call } = setup();
  assert.equal((await call('POST', '/api/status', { phone: '3105551234', lastName: 'Garcia' })).status, 404);
  const on = setup({ options: { phoneNameLookup: true } });
  const ok = await on.call('POST', '/api/status', { phone: '(310) 555-1234', lastName: 'Garcia' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.repairs.length, 1); // only the open repair, not picked-up history
  assertNoSecrets(ok.body);
  assert.equal((await on.call('POST', '/api/status', { phone: '3105551234' })).status, 404);
  assert.equal((await on.call('POST', '/api/status', { lastName: 'Garcia' })).status, 404);
  assert.equal((await on.call('POST', '/api/status', { phone: '3105551234', lastName: 'Smith' })).status, 404);
});

test('Quick Status: guessing is blocked after a few tries', async () => {
  const { call } = setup();
  let last;
  for (let i = 0; i < 9; i++) last = await call('POST', '/api/status', { ticket: 'T-10482', lastName: 'wrong' + i });
  assert.equal(last.status, 429);
  // Even the right answer waits until the limit resets.
  assert.equal((await call('POST', '/api/status', { ticket: 'T-10482', lastName: 'Garcia' })).status, 429);
});

async function signIn(s, email = 'maria@example.com') {
  await s.call('POST', '/api/auth/request-code', { email });
  const code = s.email.sent.at(-1).subject.match(/\d{6}/)[0];
  return (await s.call('POST', '/api/auth/verify', { email, code })).body.token;
}

test('Sign-in: same answer whether or not the email is on file; no email sent to unknown', async () => {
  const s = setup();
  const known = await s.call('POST', '/api/auth/request-code', { email: 'Maria@Example.com ' });
  const unknown = await s.call('POST', '/api/auth/request-code', { email: 'nobody@example.com' });
  assert.deepEqual(known.body, unknown.body);
  assert.equal(s.email.sent.length, 1);
  assert.equal(s.email.sent[0].to, 'maria@example.com');
});

test('Sign-in: code works once; wrong codes are capped at 5 tries', async () => {
  const s = setup();
  const token = await signIn(s);
  assert.ok(token);
  // The used code cannot be used again.
  const code = s.email.sent.at(-1).subject.match(/\d{6}/)[0];
  assert.equal((await s.call('POST', '/api/auth/verify', { email: 'maria@example.com', code })).status, 401);

  await s.call('POST', '/api/auth/request-code', { email: 'maria@example.com' });
  const good = s.email.sent.at(-1).subject.match(/\d{6}/)[0];
  const bad = good === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) assert.equal((await s.call('POST', '/api/auth/verify', { email: 'maria@example.com', code: bad })).status, 401);
  assert.equal((await s.call('POST', '/api/auth/verify', { email: 'maria@example.com', code: good })).status, 401, 'code is dead after 5 wrong tries');
});

test('My Account: shows own repairs, history, receipts, check-in, terms; never staff notes', async () => {
  const s = setup();
  const token = await signIn(s);
  const me = await s.call('GET', '/api/me', null, token);
  assert.equal(me.status, 200);
  assert.equal(me.body.firstName, 'Maria');
  assert.equal(me.body.current.length, 1);
  const cur = me.body.current[0];
  assert.equal(cur.receipt.total, 244.98);
  assert.equal(cur.receipt.balanceDue, 244.98);
  assert.equal(cur.checkin.answers.length, 6);
  assert.ok(cur.checkin.termsSignedAt);
  assert.equal(me.body.history.length, 2);
  assert.ok(me.body.history.find((h) => h.kind === 'Repair').warranty.until);
  assertNoSecrets(me.body);
  const det = await s.call('GET', '/api/me/tickets/t1', null, token);
  assert.equal(det.status, 200);
  assertNoSecrets(det.body);
});

test('My Account: cannot open someone else\'s ticket; bad or missing token is refused', async () => {
  const s = setup();
  const token = await signIn(s);
  const other = await s.call('GET', '/api/me/tickets/t2', null, token); // James's ticket
  assert.equal(other.status, 404);
  assert.equal((await s.call('GET', '/api/me', null, null)).status, 401);
  const forged = token.slice(0, -3) + (token.endsWith('aaa') ? 'bbb' : 'aaa');
  assert.equal((await s.call('GET', '/api/me', null, forged)).status, 401);
});

test('Nothing here can write to RepairDesk: the app only calls read methods', async () => {
  const s = setup();
  const token = await signIn(s);
  await s.call('POST', '/api/status', { ticket: 'T-10482', lastName: 'Garcia' });
  await s.call('GET', '/api/me', null, token);
  const readMethods = new Set(['getTicketByNumber', 'getTicket', 'getCustomer', 'findCustomersByEmail', 'findCustomersByPhone', 'listTicketsForCustomer', 'listInvoicesForCustomer', 'listTicketsUpdatedSince']);
  for (const c of s.rd.calls) assert.ok(readMethods.has(c), c);
});
