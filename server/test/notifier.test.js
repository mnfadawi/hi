import test from 'node:test';
import assert from 'node:assert/strict';
import { setup, TUE_10AM, HOUR, DAY } from './helpers.js';
import { runPoll } from '../src/notifier.js';
import { STATUS } from '../src/config.js';

const MIN = 60 * 1000;

async function started() {
  const s = setup();
  await runPoll(s.deps, TUE_10AM); // first run: remember, send nothing
  return s;
}

test('First run sends nothing, even for tickets already Ready', async () => {
  const s = setup();
  s.rd._setStatus('T-10490', STATUS.READY_PAID, TUE_10AM - HOUR);
  const r = await runPoll(s.deps, TUE_10AM);
  assert.equal(r.bootstrapped, true);
  assert.equal(s.email.sent.length, 0);
});

test('In Progress -> Ready - Not Paid sends one email with balance due', async () => {
  const s = await started();
  s.rd._setStatus('T-10482', STATUS.READY_NOT_PAID, TUE_10AM + MIN);
  const r = await runPoll(s.deps, TUE_10AM + 2 * MIN);
  assert.equal(r.sent.length, 1);
  const m = s.email.sent[0];
  assert.equal(m.to, 'maria@example.com');
  assert.match(m.subject, /iPhone 14 Pro is ready/);
  assert.match(m.text, /Balance due: \$244\.98/);
  assert.match(m.text, /Since your phone is with us, we sent this to your email\./); // her check-in said Yes
  assert.ok(!/PRIVATE|rude|Supplier/.test(m.html + m.text));
  // Next poll: nothing new.
  await runPoll(s.deps, TUE_10AM + 3 * MIN);
  assert.equal(s.email.sent.length, 1);
});

test('Ready - Paid shows Paid and $0.00; "phone with us" line only when the answer is Yes', async () => {
  const s = await started();
  s.rd._setStatus('T-10490', STATUS.READY_PAID, TUE_10AM + MIN);
  await runPoll(s.deps, TUE_10AM + 2 * MIN);
  const m = s.email.sent[0];
  assert.match(m.text, /Payment: Paid\. Balance due: \$0\.00/);
  assert.ok(!/phone is with us/.test(m.text));
});

test('Switching between Ready - Not Paid and Ready - Paid does not send again', async () => {
  const s = await started();
  s.rd._setStatus('T-10482', STATUS.READY_NOT_PAID, TUE_10AM + MIN);
  await runPoll(s.deps, TUE_10AM + 2 * MIN);
  s.rd._setStatus('T-10482', STATUS.READY_PAID, TUE_10AM + 3 * MIN);
  await runPoll(s.deps, TUE_10AM + 4 * MIN);
  assert.equal(s.email.sent.length, 1);
});

test('Ready -> In Progress -> Ready sends "ready" again', async () => {
  const s = await started();
  s.rd._setStatus('T-10482', STATUS.READY_NOT_PAID, TUE_10AM + MIN);
  await runPoll(s.deps, TUE_10AM + 2 * MIN);
  s.rd._setStatus('T-10482', STATUS.IN_PROGRESS, TUE_10AM + 3 * MIN);
  await runPoll(s.deps, TUE_10AM + 4 * MIN);
  s.rd._setStatus('T-10482', STATUS.READY_NOT_PAID, TUE_10AM + 5 * MIN);
  await runPoll(s.deps, TUE_10AM + 6 * MIN);
  assert.equal(s.email.sent.length, 2);
});

test('One reminder after 2 days, only during open hours, never twice', async () => {
  const s = await started();
  s.rd._setStatus('T-10482', STATUS.READY_NOT_PAID, TUE_10AM + MIN);
  await runPoll(s.deps, TUE_10AM + 2 * MIN);
  // 47 hours later: too early.
  await runPoll(s.deps, TUE_10AM + 47 * HOUR);
  assert.equal(s.email.sent.length, 1);
  // Thursday 11:30 PM: 2 days passed but the shop is closed -> wait.
  const thuNight = Date.parse('2026-12-25T07:30:00Z');
  const r1 = await runPoll(s.deps, thuNight);
  assert.equal(r1.reminders.length, 0);
  // Friday 9:05 AM: open -> reminder.
  const friMorning = Date.parse('2026-12-25T17:05:00Z');
  const r2 = await runPoll(s.deps, friMorning);
  assert.equal(r2.reminders.length, 1);
  assert.match(s.email.sent.at(-1).subject, /^Reminder: your iPhone 14 Pro is ready/);
  await runPoll(s.deps, friMorning + HOUR);
  assert.equal(s.email.sent.filter((m) => /^Reminder/.test(m.subject)).length, 1);
});

test('Picked Up cancels the reminder', async () => {
  const s = await started();
  s.rd._setStatus('T-10482', STATUS.READY_NOT_PAID, TUE_10AM + MIN);
  await runPoll(s.deps, TUE_10AM + 2 * MIN);
  s.rd._setStatus('T-10482', STATUS.PICKED_UP, TUE_10AM + HOUR);
  await runPoll(s.deps, TUE_10AM + HOUR + MIN);
  const r = await runPoll(s.deps, TUE_10AM + 2 * DAY + HOUR);
  assert.equal(r.reminders.length, 0);
  assert.equal(s.email.sent.length, 1);
});

test('Customer with no email and no app: logged as NOT REACHED in the daily summary, sent once after closing', async () => {
  const s = await started();
  s.rd._setStatus('T-10501', STATUS.READY_NOT_PAID, TUE_10AM + MIN); // Ana has no email
  const r = await runPoll(s.deps, TUE_10AM + 2 * MIN);
  assert.deepEqual(r.sent[0].channels, []);
  s.rd._setStatus('T-10482', STATUS.READY_PAID, TUE_10AM + 3 * MIN);
  await runPoll(s.deps, TUE_10AM + 4 * MIN);
  // 8:10 PM Tuesday: summary goes to the shop.
  const after = Date.parse('2026-12-23T04:10:00Z');
  const r2 = await runPoll(s.deps, after);
  assert.equal(r2.summary, true);
  const sum = s.email.sent.at(-1);
  assert.equal(sum.to, 'info@phoneelectrik.com');
  assert.match(sum.text, /T-10501 +Ana Núñez .*NOT REACHED/);
  assert.match(sum.text, /T-10482 +Maria Garcia .*email/);
  assert.match(sum.text, /Staff can still call or text customers anytime/);
  await runPoll(s.deps, after + MIN);
  assert.equal(s.email.sent.filter((m) => m.to === 'info@phoneelectrik.com').length, 1);
});

test('If email sending fails, it retries on the next check (up to 3 times)', async () => {
  const s = await started();
  let fails = 2;
  const real = s.email.send.bind(s.email);
  s.email.send = async (m) => { if (fails-- > 0) throw new Error('email down'); return real(m); };
  s.rd._setStatus('T-10482', STATUS.READY_NOT_PAID, TUE_10AM + MIN);
  const a = await runPoll(s.deps, TUE_10AM + 2 * MIN);
  assert.equal(a.errors.length, 1);
  await runPoll(s.deps, TUE_10AM + 3 * MIN);
  const c = await runPoll(s.deps, TUE_10AM + 4 * MIN);
  assert.equal(c.sent.length, 1);
  assert.equal(s.email.sent.length, 1);
});
