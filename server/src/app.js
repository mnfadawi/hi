// The web API the app talks to. Every RepairDesk call here is a read.
//
// GET  /api/health
// GET  /api/shop                  shop info, hours, open now
// POST /api/status                Quick Status (no sign-in)
// POST /api/auth/request-code     email a one-time code
// POST /api/auth/verify           code -> session token
// GET  /api/me                    signed-in account (current repairs + history)
// GET  /api/me/tickets/:id        one of the customer's own tickets
// GET  /api/me/invoices/:id       one of the customer's own purchases
// GET  /api/push/public-key       for turning on notifications
// POST /api/push/subscribe        save this device for notifications
// POST /api/push/unsubscribe

import { SHOP, isClosed } from './config.js';
import { isOpen, pickupLine, weekHours } from './hours.js';
import { json, normName, normTicket, last4, digits, isEmail } from './util.js';
import { quickStatusView, accountView, ticketDetailView, invoiceView } from './views.js';
import { requestCode, verifyCode, readSession, rateLimit } from './auth.js';
import { codeMessage } from './templates.js';
import { isValidSubscription } from './push.js';

const NOT_FOUND_MSG = 'We couldn’t find a repair with those details. Please check and try again, or call us at (323) 348-6756.';
const LIMIT_MSG = 'Too many tries. Please wait a few minutes, or call us at (323) 348-6756.';

async function readBody(req) {
  const text = await req.text();
  if (text.length > 4096) throw new Error('too big');
  try { return JSON.parse(text || '{}'); } catch { return {}; }
}

const hex = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24);

export function createApp(deps) {
  const { rd, store, secret } = deps;
  const options = { phoneNameLookup: false, ...deps.options };
  const allowed = new Set(deps.allowedOrigins || []);

  function cors(req) {
    const o = req.headers.get('origin');
    return o && allowed.has(o)
      ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'content-type, authorization', 'access-control-allow-methods': 'GET, POST', vary: 'origin' }
      : {};
  }

  async function session(req) {
    const h = req.headers.get('authorization') || '';
    return readSession(secret, h.startsWith('Bearer ') ? h.slice(7) : '');
  }

  const routes = {
    'GET /api/health': async () => json({ ok: true, mode: deps.mode || 'unknown' }),

    'GET /api/shop': async () => json({
      name: SHOP.name, phone: SHOP.phoneDisplay, email: SHOP.email, address: SHOP.address, mapsUrl: SHOP.mapsUrl,
      openNow: isOpen(), pickupLine: pickupLine(), hours: weekHours(),
      phoneNameLookup: !!options.phoneNameLookup,
    }),

    'POST /api/status': async (req, ip) => {
      const b = await readBody(req);
      if (!(await rateLimit(store, `status-ip:${ip}`, 30, 60 * 60 * 1000))) return json({ error: LIMIT_MSG }, 429);
      const lastName = normName(b.lastName);
      const p4 = digits(b.phoneLast4);

      // Mode A (approved): ticket number + last name OR last 4 of phone.
      if (b.ticket) {
        const tn = normTicket(b.ticket);
        if (!tn || (!lastName && p4.length !== 4)) return json({ error: NOT_FOUND_MSG }, 404);
        if (!(await rateLimit(store, `status-ticket:${tn}`, 8, 60 * 60 * 1000))) return json({ error: LIMIT_MSG }, 429);
        const t = await rd.getTicketByNumber(tn);
        const c = t && (await rd.getCustomer(t.customerId));
        const match = c && ((lastName && normName(c.lastName) === lastName) || (p4.length === 4 && last4(c.phone) === p4));
        return match ? json({ repairs: [quickStatusView(t)] }) : json({ error: NOT_FOUND_MSG }, 404);
      }

      // Mode B (waiting for owner's OK): full phone number + last name, no ticket number.
      // Both are required together; never one alone.
      if (options.phoneNameLookup && b.phone) {
        const ph = digits(b.phone).slice(-10);
        if (ph.length !== 10 || !lastName) return json({ error: NOT_FOUND_MSG }, 404);
        if (!(await rateLimit(store, `status-phone:${await hex(ph)}`, 8, 60 * 60 * 1000))) return json({ error: LIMIT_MSG }, 429);
        const customers = (await rd.findCustomersByPhone?.(ph)) || [];
        const mine = customers.filter((c) => normName(c.lastName) === lastName);
        const repairs = [];
        for (const c of mine) for (const t of await rd.listTicketsForCustomer(c.id)) if (!isClosed(t.status)) repairs.push(quickStatusView(t));
        return repairs.length ? json({ repairs }) : json({ error: NOT_FOUND_MSG }, 404);
      }
      return json({ error: NOT_FOUND_MSG }, 404);
    },

    'POST /api/auth/request-code': async (req, ip) => {
      const b = await readBody(req);
      if (!isEmail(b.email)) return json({ error: 'Please enter a valid email.' }, 400);
      const r = await requestCode({
        store, rd, email: b.email, ip, secret,
        sendCode: ({ to, code, firstName }) => {
          const m = codeMessage({ code, firstName, appUrl: deps.appUrl });
          return deps.email.send({ to, subject: m.subject, html: m.html, text: m.text });
        },
      });
      if (r.limited) return json({ error: LIMIT_MSG }, 429);
      return json({ ok: true, message: 'If that email is on file, we sent a 6-digit code. It expires in 10 minutes.' });
    },

    'POST /api/auth/verify': async (req, ip) => {
      const b = await readBody(req);
      if (!isEmail(b.email) || !/^\d{6}$/.test(String(b.code || '').trim())) return json({ error: 'Please enter the 6-digit code.' }, 400);
      const r = await verifyCode({ store, email: b.email, code: b.code, ip, secret });
      if (r.limited) return json({ error: LIMIT_MSG }, 429);
      return r.ok ? json({ token: r.token }) : json({ error: 'That code didn’t work. Check it, or ask for a new one.' }, 401);
    },

    'GET /api/me': async (req) => {
      const s = await session(req);
      if (!s) return json({ error: 'Please sign in.' }, 401);
      const customers = (await Promise.all(s.cids.map((id) => rd.getCustomer(id)))).filter(Boolean);
      if (!customers.length) return json({ error: 'Please sign in.' }, 401);
      const tickets = (await Promise.all(customers.map((c) => rd.listTicketsForCustomer(c.id)))).flat();
      const invoices = (await Promise.all(customers.map((c) => rd.listInvoicesForCustomer(c.id)))).flat();
      return json(accountView(customers[0], tickets, invoices));
    },

    'GET /api/push/public-key': async () => json({ publicKey: deps.vapid?.publicKey || null }),

    'POST /api/push/subscribe': async (req) => {
      const s = await session(req);
      if (!s) return json({ error: 'Please sign in.' }, 401);
      const b = await readBody(req);
      if (!isValidSubscription(b)) return json({ error: 'Invalid subscription.' }, 400);
      const sub = { endpoint: b.endpoint, keys: { p256dh: b.keys.p256dh, auth: b.keys.auth } };
      const id = await hex(sub.endpoint);
      for (const cid of s.cids) await store.put(`push:${cid}:${id}`, sub, 365 * 24 * 3600 * 1000);
      return json({ ok: true });
    },

    'POST /api/push/unsubscribe': async (req) => {
      const s = await session(req);
      if (!s) return json({ error: 'Please sign in.' }, 401);
      const b = await readBody(req);
      const id = await hex(String(b.endpoint || ''));
      for (const cid of s.cids) await store.delete(`push:${cid}:${id}`);
      return json({ ok: true });
    },
  };

  return async function fetchHandler(req) {
    const url = new URL(req.url);
    const ip = req.headers.get('cf-connecting-ip') || 'local';
    const extra = cors(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: extra });
    let res;
    try {
      let handler = routes[`${req.method} ${url.pathname}`];
      let m;
      if (!handler && req.method === 'GET' && (m = url.pathname.match(/^\/api\/me\/(tickets|invoices)\/([A-Za-z0-9_-]{1,64})$/))) {
        handler = async () => {
          const s = await session(req);
          if (!s) return json({ error: 'Please sign in.' }, 401);
          if (m[1] === 'tickets') {
            const t = await rd.getTicket(m[2]);
            // Only the customer's own tickets. Someone else's looks exactly like "not found".
            return t && s.cids.includes(t.customerId) ? json(ticketDetailView(t)) : json({ error: 'Not found.' }, 404);
          }
          const inv = (await Promise.all(s.cids.map((c) => rd.listInvoicesForCustomer(c)))).flat().find((i) => i.id === m[2]);
          return inv ? json(invoiceView(inv)) : json({ error: 'Not found.' }, 404);
        };
      }
      res = handler ? await handler(req, ip) : json({ error: 'Not found.' }, 404);
    } catch (err) {
      deps.log?.(`error ${req.method} ${url.pathname}: ${err.message}`);
      res = json({ error: 'Something went wrong on our side. Please try again, or call us at (323) 348-6756.' }, 500);
    }
    for (const [k, v] of Object.entries(extra)) res.headers.set(k, v);
    return res;
  };
}
