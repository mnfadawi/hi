// Local test server with FAKE data. Never talks to RepairDesk.
// Run: npm run dev   then open http://localhost:8787
// Sign-in codes are printed here instead of emailed.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { MemoryStore } from './store.js';
import { FakeRepairDesk } from './repairdesk/fake.js';
import { OutboxEmail } from './email.js';
import { generateVapidKeys } from './push.js';

const APP_DIR = fileURLToPath(new URL('../../app/', import.meta.url));
const PORT = Number(process.env.PORT || 8787);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

const email = new OutboxEmail();
const realSend = email.send.bind(email);
email.send = async (m) => { console.log(`[email to ${m.to}] ${m.subject}`); return realSend(m); };
const deps = {
  mode: 'fake', rd: new FakeRepairDesk(), store: new MemoryStore(), email,
  secret: 'local-dev-only-secret-not-used-anywhere-else', appUrl: `http://localhost:${PORT}`,
  vapid: { ...(await generateVapidKeys()), subject: 'mailto:info@phoneelectrik.com' },
  options: { phoneNameLookup: process.env.PHONE_NAME_LOOKUP === 'on' },
  log: console.log,
};
const api = createApp(deps);

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (url.pathname === '/dev/outbox') { // dev only: see the emails that "would" be sent
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(email.sent.slice(-10).map(({ to, subject, text }) => ({ to, subject, text }))));
    }
    if (url.pathname.startsWith('/api/')) {
      const chunks = []; for await (const c of req) chunks.push(c);
      const r = await api(new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
    if (p.endsWith('/')) p += 'index.html';
    const file = join(APP_DIR, p);
    if (!file.startsWith(APP_DIR)) { res.writeHead(403); return res.end(); }
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Fake-data app running at http://localhost:${PORT} (no RepairDesk connection)`));
