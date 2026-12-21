// FAKE RepairDesk with made-up sample customers. No real data.
// Same methods as the real client, so everything else can be built and
// tested before we connect to RepairDesk.
//
// Every record also carries things customers must NEVER see (staff notes,
// cost prices, internal flags), so tests can prove they stay hidden.

import { STATUS } from '../config.js';
import { normTicket, normEmail } from '../util.js';

const DAY = 24 * 60 * 60 * 1000;

export function sampleData(now = Date.now()) {
  const customers = [
    { id: 'c1', firstName: 'Maria', lastName: 'Garcia', email: 'maria@example.com', phone: '(310) 555-1234', backupPhone: '' },
    { id: 'c2', firstName: 'James', lastName: "O'Neil", email: 'james@example.com', phone: '424-555-9876', backupPhone: '(310) 555-2222' },
    { id: 'c3', firstName: 'Ana', lastName: 'Núñez', email: '', phone: '310 555 7777', backupPhone: '' },
  ];
  const checkin = (a) => ({
    answers: [
      ['Turns on', a[0]], ['Charges', a[1]], ['Screen cracked', a[2]], ['Back cracked', a[3]], ['Water damage', a[4]],
      ['Is this phone on the device?', a[5]],
    ],
    problem: a[6],
    termsSignedAt: a[7],
    termsText: 'Sample terms: 90-day warranty on the part we replaced. Keep your receipt. Physical or liquid damage voids the warranty. Please back up your device; we are not responsible for data loss. Devices left more than 30 days may no longer be held.',
  });
  const tickets = [
    {
      id: 't1', number: 'T-10482', customerId: 'c1', device: 'iPhone 14 Pro', repair: 'Screen replacement',
      status: STATUS.IN_PROGRESS, createdAt: now - 3 * DAY, updatedAt: now - 3 * DAY, pickedUpAt: null,
      items: [{ name: 'iPhone 14 Pro screen replacement', price: 229.99 }, { name: 'Tempered glass screen protector', price: 14.99 }],
      amountPaid: 0,
      checkin: checkin(['Yes', 'Yes', 'Yes', 'No', 'No', 'Yes', 'Screen cracked after a drop, touch still works.', now - 3 * DAY]),
      staffNotes: 'PRIVATE: customer was rude, gave 10% off. Supplier cost $82.',
      internal: { costPrice: 82, assignedTech: 'Sam' },
    },
    {
      id: 't2', number: 'T-10490', customerId: 'c2', device: 'Samsung Galaxy S23', repair: 'Charging port repair',
      status: STATUS.WAITING_PART, createdAt: now - 2 * DAY, updatedAt: now - 2 * DAY, pickedUpAt: null,
      items: [{ name: 'Galaxy S23 charging port repair', price: 89.99 }], amountPaid: 89.99,
      checkin: checkin(['Yes', 'No', 'No', 'No', 'No', 'No', 'Not charging, port loose.', now - 2 * DAY]),
      staffNotes: 'PRIVATE: part ordered from supplier X.', internal: { costPrice: 20 },
    },
    {
      id: 't3', number: 'T-09876', customerId: 'c1', device: 'iPhone 14 Pro', repair: 'Battery replacement',
      status: STATUS.PICKED_UP, createdAt: now - 140 * DAY, updatedAt: now - 139 * DAY, pickedUpAt: now - 139 * DAY,
      items: [{ name: 'iPhone 14 Pro battery replacement', price: 89.99 }], amountPaid: 89.99,
      checkin: checkin(['Yes', 'Yes', 'No', 'No', 'No', 'No', 'Battery drains fast.', now - 140 * DAY]),
      staffNotes: 'PRIVATE: battery health was 71%.', internal: {},
    },
    {
      id: 't4', number: 'T-10501', customerId: 'c3', device: 'iPad 9th gen', repair: 'Screen replacement',
      status: STATUS.IN_PROGRESS, createdAt: now - 1 * DAY, updatedAt: now - 1 * DAY, pickedUpAt: null,
      items: [{ name: 'iPad 9 glass replacement', price: 119.99 }], amountPaid: 0,
      checkin: checkin(['Yes', 'Yes', 'Yes', 'No', 'No', 'No phone number', 'Glass cracked.', now - 1 * DAY]),
      staffNotes: 'PRIVATE', internal: {},
    },
  ];
  const invoices = [
    { id: 'i1', number: 'INV-5521', customerId: 'c1', date: now - 139 * DAY, items: [{ name: 'USB-C fast charger + cable', price: 34.98 }], amountPaid: 34.98, ticketId: null, staffNotes: 'PRIVATE' },
  ];
  return { customers, tickets, invoices };
}

export class FakeRepairDesk {
  constructor(data = sampleData()) { this.data = data; this.calls = []; }
  _log(m) { this.calls.push(m); }
  async getTicketByNumber(num) {
    this._log('getTicketByNumber');
    const n = normTicket(num);
    return structuredClone(this.data.tickets.find((t) => n && normTicket(t.number) === n) || null);
  }
  async getTicket(id) { this._log('getTicket'); return structuredClone(this.data.tickets.find((t) => t.id === id) || null); }
  async getCustomer(id) { this._log('getCustomer'); return structuredClone(this.data.customers.find((c) => c.id === id) || null); }
  async findCustomersByEmail(email) {
    this._log('findCustomersByEmail');
    const e = normEmail(email);
    return structuredClone(this.data.customers.filter((c) => e && normEmail(c.email) === e));
  }
  async findCustomersByPhone(phone10) {
    this._log('findCustomersByPhone');
    const d = (x) => String(x || '').replace(/\D+/g, '').slice(-10);
    return structuredClone(this.data.customers.filter((c) => phone10 && (d(c.phone) === phone10 || d(c.backupPhone) === phone10)));
  }
  async listTicketsForCustomer(cid) { this._log('listTicketsForCustomer'); return structuredClone(this.data.tickets.filter((t) => t.customerId === cid)); }
  async listInvoicesForCustomer(cid) { this._log('listInvoicesForCustomer'); return structuredClone(this.data.invoices.filter((i) => i.customerId === cid)); }
  async listTicketsUpdatedSince(ms) { this._log('listTicketsUpdatedSince'); return structuredClone(this.data.tickets.filter((t) => t.updatedAt >= ms)); }

  // Test helper only (pretend staff changed the status in RepairDesk).
  _setStatus(number, status, at = Date.now()) {
    const t = this.data.tickets.find((x) => x.number === number);
    t.status = status; t.updatedAt = at;
    if (status === STATUS.PICKED_UP) t.pickedUpAt = at;
    if (status === STATUS.READY_PAID) t.amountPaid = t.items.reduce((a, b) => a + b.price, 0);
  }
}
