// Runs about every minute. Reads RepairDesk (read only), finds tickets that
// just became Ready, and sends email + push. Also sends the one 2-day
// reminder (open hours only) and the daily summary to the shop.
//
// Rules (approved by the owner):
//  - Not Ready -> Ready (Paid or Not Paid): send "ready".
//  - Ready - Paid <-> Ready - Not Paid: send nothing new.
//  - Ready -> In Progress -> Ready: send "ready" again (new cycle).
//  - 2 days after Ready, still Ready, shop open: one reminder.
//  - Picked Up or any other status: reminder cancelled.
//  - First run ever: remember current statuses, send nothing (no surprise blast).

import { RULES, isReady } from './config.js';
import { isOpen, isSummaryTime, shopLocal } from './hours.js';
import { readyMessage, summaryMessage } from './templates.js';
import { sendPush } from './push.js';
import { SHOP } from './config.js';

export async function pushToCustomer({ store, vapid, fetchImpl, cid, message }) {
  if (!vapid?.privateKey) return 0;
  let delivered = 0;
  for (const { key, value: sub } of await store.list(`push:${cid}:`)) {
    try {
      const r = await sendPush(sub, message, vapid, fetchImpl);
      if (r.ok) delivered++;
      if (r.gone) await store.delete(key);
    } catch { /* one bad device should not stop the others */ }
  }
  return delivered;
}

async function notify({ deps, ticket, kind, now }) {
  const { rd, store, email, appUrl } = deps;
  const customer = await rd.getCustomer(ticket.customerId);
  if (!customer) return { channels: [], name: '?' };
  const msg = readyMessage({ kind, customer, ticket, appUrl, now: new Date(now) });
  const channels = [];
  if (customer.email) {
    await email.send({ to: customer.email, subject: msg.subject, html: msg.html, text: msg.text, replyTo: SHOP.email });
    channels.push('email');
  }
  const pushed = await pushToCustomer({ store, vapid: deps.vapid, fetchImpl: deps.fetchImpl, cid: customer.id, message: msg.push });
  if (pushed) channels.push(`push (${pushed} device${pushed > 1 ? 's' : ''})`);
  return { channels, name: `${customer.firstName} ${customer.lastName}`.trim() };
}

async function logSent(store, now, entry) {
  const { ymd, hour, minute } = shopLocal(new Date(now));
  const key = `log:${ymd}:${String(now).padStart(15, '0')}:${entry.ticket}:${entry.kind}`;
  await store.put(key, { ...entry, time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}` }, 40 * 24 * 3600 * 1000);
}

export async function runPoll(deps, now = Date.now()) {
  const { rd, store } = deps;
  const report = { sent: [], reminders: [], errors: [], bootstrapped: false, summary: false };
  const meta = (await store.get('poll:meta')) || { lastPollAt: 0, bootstrapped: false };
  const since = meta.lastPollAt ? meta.lastPollAt - RULES.pollOverlapMs : 0;
  const tickets = await rd.listTicketsUpdatedSince(since);

  for (const t of tickets) {
    const stateKey = `tstate:${t.id}`;
    const prev = await store.get(stateKey);
    const nowReady = isReady(t.status);
    const wasReady = prev ? isReady(prev.status) : false;
    try {
      if (!meta.bootstrapped) {
        if (nowReady) await store.put(`ready:${t.id}`, { readyAt: now, reminderSent: true, number: t.number });
      } else if (nowReady && !wasReady) {
        const attempts = (prev?.attempts || 0) + 1;
        try {
          const r = await notify({ deps, ticket: t, kind: 'ready', now });
          await store.put(`ready:${t.id}`, { readyAt: now, reminderSent: false, number: t.number });
          await logSent(store, now, { kind: 'ready', ticket: t.number, device: t.device, name: r.name, channels: r.channels });
          report.sent.push({ ticket: t.number, channels: r.channels });
        } catch (err) {
          report.errors.push({ ticket: t.number, error: String(err.message || err) });
          if (attempts < RULES.maxSendAttempts) { await store.put(stateKey, { status: prev?.status ?? null, attempts }); continue; }
          await logSent(store, now, { kind: 'ready', ticket: t.number, device: t.device, name: '(send failed)', channels: [] });
        }
      } else if (!nowReady) {
        await store.delete(`ready:${t.id}`);
      }
      await store.put(stateKey, { status: t.status, attempts: 0 }, 400 * 24 * 3600 * 1000);
    } catch (err) {
      report.errors.push({ ticket: t.number, error: String(err.message || err) });
    }
  }
  if (!meta.bootstrapped) report.bootstrapped = true;

  // 2-day reminders, only while the shop is open.
  if (meta.bootstrapped && isOpen(new Date(now))) {
    for (const { key, value: r } of await store.list('ready:')) {
      if (r.reminderSent || now - r.readyAt < RULES.reminderAfterMs) continue;
      const id = key.slice('ready:'.length);
      try {
        const t = await rd.getTicket(id); // double-check it's still Ready right now
        if (!t || !isReady(t.status)) { await store.delete(key); continue; }
        const res = await notify({ deps, ticket: t, kind: 'reminder', now });
        await store.put(key, { ...r, reminderSent: true });
        await logSent(store, now, { kind: 'reminder', ticket: t.number, device: t.device, name: res.name, channels: res.channels });
        report.reminders.push({ ticket: t.number, channels: res.channels });
      } catch (err) { report.errors.push({ ticket: r.number, error: String(err.message || err) }); }
    }
  }

  // Daily summary to the shop, once, after closing.
  const { ymd } = shopLocal(new Date(now));
  if (meta.bootstrapped && deps.summaryTo && isSummaryTime(new Date(now)) && !(await store.get(`summary:${ymd}`))) {
    const entries = (await store.list(`log:${ymd}:`)).map((x) => x.value);
    const m = summaryMessage({ ymd, entries });
    try {
      await deps.email.send({ to: deps.summaryTo, subject: m.subject, html: m.html, text: m.text });
      await store.put(`summary:${ymd}`, true, 3 * 24 * 3600 * 1000);
      report.summary = true;
    } catch (err) { report.errors.push({ summary: ymd, error: String(err.message || err) }); }
  }

  await store.put('poll:meta', { lastPollAt: now, bootstrapped: true });
  return report;
}
