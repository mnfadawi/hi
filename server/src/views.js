// What customers are allowed to see. ALLOW-LIST ONLY:
// every field is copied by name, so staff notes, costs, internal fields and
// anything RepairDesk adds in the future are left out automatically.

import { SHOP, STATUS, STATUS_VIEW, isClosed } from './config.js';

const DAY = 24 * 60 * 60 * 1000;
const sum = (items) => Math.round((items || []).reduce((a, b) => a + Number(b.price || 0), 0) * 100) / 100;

export function isPaid(t) {
  if (t.status === STATUS.READY_PAID || t.status === STATUS.WAITING_PART) return true;
  if (t.status === STATUS.READY_NOT_PAID) return false;
  return sum(t.items) > 0 && Number(t.amountPaid || 0) >= sum(t.items);
}

function statusView(t) {
  const v = STATUS_VIEW[t.status] || { headline: 'In the shop', step: 1, tone: 'progress' };
  return { status: t.status, headline: v.headline, step: v.step, tone: v.tone };
}

// Quick Status (no sign-in): device, repair, status, paid or not. Nothing else.
export function quickStatusView(t) {
  return { ticket: t.number, device: t.device, repair: t.repair, ...statusView(t), paid: isPaid(t) };
}

function receipt(items, amountPaid) {
  const total = sum(items);
  const paid = Math.min(Number(amountPaid || 0), total);
  return {
    items: (items || []).map((i) => ({ name: i.name, price: Number(i.price || 0) })),
    total,
    balanceDue: Math.round((total - paid) * 100) / 100,
  };
}

function warranty(t) {
  if (!t.pickedUpAt) return { startsAtPickup: true, days: SHOP.warrantyDays };
  return { until: t.pickedUpAt + SHOP.warrantyDays * DAY, days: SHOP.warrantyDays };
}

// Signed-in detail for one of the customer's own tickets.
export function ticketDetailView(t) {
  const r = receipt(t.items, t.amountPaid);
  if (t.status === STATUS.READY_PAID || t.status === STATUS.WAITING_PART) r.balanceDue = 0;
  return {
    id: t.id, ticket: t.number, device: t.device, repair: t.repair, ...statusView(t), paid: isPaid(t),
    checkedInAt: t.createdAt, pickedUpAt: t.pickedUpAt || null,
    warranty: warranty(t), receipt: r,
    checkin: t.checkin ? {
      answers: (t.checkin.answers || []).map(([q, a]) => [String(q), String(a)]),
      problem: t.checkin.problem || '',
      termsSignedAt: t.checkin.termsSignedAt || null,
      termsText: t.checkin.termsText || '',
    } : null,
  };
}

export function invoiceView(i) {
  return { id: i.id, invoice: i.number, date: i.date, ...receipt(i.items, i.amountPaid), kind: 'Purchase' };
}

export function accountView(customer, tickets, invoices) {
  const current = tickets.filter((t) => !isClosed(t.status)).sort((a, b) => b.createdAt - a.createdAt);
  const pastRepairs = tickets.filter((t) => isClosed(t.status)).map((t) => ({
    kind: 'Repair', id: t.id, ticket: t.number, device: t.device, repair: t.repair,
    date: t.pickedUpAt || t.updatedAt, total: sum(t.items), warranty: warranty(t),
  }));
  const purchases = invoices.filter((i) => !i.ticketId).map((i) => ({
    kind: 'Purchase', id: i.id, invoice: i.number, item: (i.items || []).map((x) => x.name).join(', '), date: i.date, total: sum(i.items),
  }));
  return {
    firstName: customer.firstName,
    current: current.map(ticketDetailView),
    history: [...pastRepairs, ...purchases].sort((a, b) => b.date - a.date),
  };
}
