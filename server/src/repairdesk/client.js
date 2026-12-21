// REAL RepairDesk client. READ ONLY.
//
// Status: NOT CONNECTED. The exact endpoints and field names are confirmed in
// Step 1 (read-only test calls on the Test Customer, with the owner's OK).
// Until then, every lookup method stops with a clear message.
//
// Safety rules built in:
//  1. Only GET requests are possible. Anything else throws before any network call.
//  2. The API key is never logged or returned. Errors are scrubbed of it.
//  3. Only known paths under the base URL are allowed.

const ALLOWED_PATH = /^\/(tickets|customers|invoices|statuses)(\/[A-Za-z0-9_-]+)?\/?$/;

export class RepairDeskReadOnlyError extends Error {}

export class RepairDeskClient {
  constructor({ apiKey, baseUrl = 'https://api.repairdesk.co/api/web/v1', fetchImpl = fetch, timeoutMs = 15000 }) {
    if (!apiKey) throw new Error('RepairDesk API key is missing (set it as a secret, never in code).');
    this.apiKey = apiKey; this.baseUrl = baseUrl.replace(/\/+$/, ''); this.fetch = fetchImpl; this.timeoutMs = timeoutMs;
  }

  scrub(text) { return String(text).split(this.apiKey).join('[hidden]'); }

  async request(method, path, params = {}) {
    if (method !== 'GET') throw new RepairDeskReadOnlyError(`Blocked: this app is read-only and never sends ${method} to RepairDesk.`);
    if (!ALLOWED_PATH.test(path)) throw new RepairDeskReadOnlyError(`Blocked: path not on the read-only allowlist: ${path}`);
    const url = new URL(this.baseUrl + path);
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    url.searchParams.set('api_key', this.apiKey);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), this.timeoutMs);
    try {
      const res = await this.fetch(url.toString(), { method: 'GET', headers: { accept: 'application/json' }, signal: ctl.signal });
      if (!res.ok) throw new Error(`RepairDesk answered ${res.status} for ${path}`);
      return await res.json();
    } catch (e) {
      throw new Error(this.scrub(e.message || e));
    } finally { clearTimeout(timer); }
  }

  get(path, params) { return this.request('GET', path, params); }

  notYetMapped(what) {
    throw new Error(`RepairDesk ${what} is not mapped yet. This is done in Step 1 after the owner approves the read-only test calls.`);
  }

  // Same methods as FakeRepairDesk. Filled in during Step 1.
  async getTicketByNumber() { return this.notYetMapped('ticket lookup'); }
  async getTicket() { return this.notYetMapped('ticket details'); }
  async getCustomer() { return this.notYetMapped('customer details'); }
  async findCustomersByEmail() { return this.notYetMapped('customer email search'); }
  async findCustomersByPhone() { return this.notYetMapped('customer phone search'); }
  async listTicketsForCustomer() { return this.notYetMapped('customer tickets'); }
  async listInvoicesForCustomer() { return this.notYetMapped('customer invoices'); }
  async listTicketsUpdatedSince() { return this.notYetMapped('recent ticket changes'); }
}
