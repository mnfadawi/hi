// Phone ElectriK customer app. One codebase for the website, the installable
// app (PWA), and later the App Store / Google Play apps (Capacitor).
// Everything shown comes from our server, which only READS RepairDesk.

const API = (window.PE_API_BASE || '') + '/api';
const SHOP = {
  phone: '(323) 348-6756', tel: 'tel:+13233486756', sms: 'sms:+13233486756',
  maps: 'https://www.google.com/maps/dir/?api=1&destination=3025+Artesia+Blvd+STE+101,+Torrance,+CA+90504',
  hours: [['Sunday', '10 AM – 6 PM', 10, 18], ['Monday', '9 AM – 8 PM', 9, 20], ['Tuesday', '9 AM – 8 PM', 9, 20], ['Wednesday', '9 AM – 8 PM', 9, 20], ['Thursday', '9 AM – 8 PM', 9, 20], ['Friday', '9 AM – 8 PM', 9, 20], ['Saturday', '9 AM – 8 PM', 9, 20]],
};
const S = { by: 'last', result: null, me: null, email: '', detail: null, shop: null };

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (n) => '$' + Number(n || 0).toFixed(2);
const fmtDate = (ms, time) => ms ? new Date(ms).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', ...(time ? { hour: 'numeric', minute: '2-digit' } : {}) }) : '';
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private mode */ } },
};

async function api(path, { method = 'GET', body, auth } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (auth) headers.authorization = 'Bearer ' + store.get('pe_token');
  let res;
  try { res = await fetch(API + path, { method, headers, body: body ? JSON.stringify(body) : undefined }); }
  catch { return { ok: false, status: 0, data: { error: 'No internet connection. Please try again, or call us at (323) 348-6756.' } }; }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth) { store.set('pe_token', null); S.me = null; }
  return { ok: res.ok, status: res.status, data };
}

const ic = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
};

// Open/closed in Torrance time, whatever the visitor's time zone.
function openNow() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const g = (t) => p.find((x) => x.type === t).value;
  const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
  const t = +g('hour') + +g('minute') / 60, h = SHOP.hours[d];
  return { open: t >= h[2] && t < h[3], h, d, next: t >= h[3] ? SHOP.hours[(d + 1) % 7] : h };
}
function sign() {
  const o = openNow();
  return `<span class="sign"><span class="dot${o.open ? '' : ' c'}"></span>${o.open ? `Open now · until ${o.h[3] - 12} PM` : `Closed now · opens ${esc(o.next[1].split(' – ')[0])}`}</span>`;
}
const hero = () => `<div class="hero"><div class="bn"><img src="/assets/banner.png" alt="Phone ElectriK: cell phone and tablet repair and accessories"></div>${sign()}</div>`;

const TONE = { progress: 'prog', waiting: 'wait', ready: 'ready', done: 'done' };
function statusCard(r) {
  return `<div class="status ${TONE[r.tone] || 'prog'}"><div class="k">Status</div><div class="v">${esc(r.headline)}</div><div class="k" style="margin-top:4px">${esc(r.status)}</div><span class="pill">${r.paid ? '✓ Paid' : 'Not paid'}</span></div>`;
}
function steps(r) {
  const n = r.step, waiting = r.tone === 'waiting';
  const L = [['Checked in', r.checkedInAt ? fmtDate(r.checkedInAt, true) : 'We have your device'], [waiting ? 'Waiting for part' : 'Repair in progress', waiting ? 'We’ll email you when it’s ready' : 'Our tech is on it'], ['Ready for pickup', 'We’ll notify you by email and app'], ['Picked up', 'Thanks for choosing us!']];
  return `<div class="steps">${L.map((x, i) => `<div class="st${i <= n ? ' on' : ''}${i === n ? ' cur' : ''}"><i>${i < n || r.tone === 'done' ? '✓' : ''}</i><div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div></div>`).join('')}</div>`;
}
const payPill = (paid) => `<span class="pill ${paid ? 'ok' : 'no'}">${paid ? 'Paid' : 'Not paid'}</span>`;
const callText = `<div class="row2"><a class="btn sec" href="${SHOP.tel}">Call</a><a class="btn sec" href="${SHOP.sms}">Text</a></div>`;

const V = {
  home: ['', () => `${hero()}
    <div class="grid">
      <a class="big pri" href="#check">${ic.search}<b>Check My Repair</b><span>Ticket number + last name</span></a>
      <a class="big wide" href="${store.get('pe_token') ? '#account' : '#signin'}">${ic.user}<b>My Account</b><span>Repairs, receipts, warranty</span></a>
      <a class="big" href="#store">${ic.phone}<b>Call / Text</b><span>${SHOP.phone}</span></a>
      <a class="big" href="${SHOP.maps}" target="_blank" rel="noopener">${ic.pin}<b>Directions</b><span>3025 Artesia Blvd, Torrance</span></a>
    </div>
    <div class="card"><h3>Get notified when it’s ready</h3><p class="mut">Add this app to your home screen, sign in, and allow notifications. We’ll also email you.</p><button class="btn sec" style="margin-top:12px" data-go="install">How to add to home screen</button></div>
    <div class="card" id="install" hidden><h3>Add to home screen</h3><p class="mut"><b>iPhone:</b> in Safari, tap Share ⬆︎, then “Add to Home Screen”.<br><b>Android / Samsung:</b> tap the ⋮ menu, then “Install app” or “Add to Home screen”.</p></div>`],

  check: ['Check My Repair', () => {
    const phoneMode = S.by === 'phone';
    return `<h1>Check your repair</h1><p class="mut">No sign-in needed. Works from any phone or computer, even if your phone is with us.</p>
    <form id="fCheck" class="card" novalidate style="display:flex;flex-direction:column;gap:14px">
      ${phoneMode ? `<div><label for="ph">Phone number</label><input id="ph" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. (310) 555-1234"></div>
        <div><label for="vf">Last name</label><input id="vf" autocomplete="family-name" placeholder="e.g. Garcia"></div>`
      : `<div><label for="tk">Ticket number</label><input id="tk" autocomplete="off" placeholder="On your receipt, e.g. T-10482"></div>
      <div class="seg" role="group" aria-label="Verify with"><button type="button" data-by="last" aria-pressed="${S.by === 'last'}">Last name</button><button type="button" data-by="ph4" aria-pressed="${S.by === 'ph4'}">Last 4 of phone</button></div>
      <div><label for="vf">${S.by === 'last' ? 'Last name' : 'Last 4 digits of phone'}</label><input id="vf" ${S.by === 'ph4' ? 'inputmode="numeric" maxlength="4" autocomplete="off"' : 'autocomplete="family-name"'} placeholder="${S.by === 'last' ? 'e.g. Garcia' : 'e.g. 1234'}"></div>`}
      <div class="err" id="eCheck" role="alert"></div>
      <button class="btn" id="bCheck">Check status</button>
      ${S.shop?.phoneNameLookup ? `<button type="button" class="btn sec" data-by="${phoneMode ? 'last' : 'phone'}">${phoneMode ? 'Use my ticket number instead' : 'No ticket number? Use phone + last name'}</button>` : ''}
    </form>`;
  }],

  status: ['Repair status', () => {
    const list = S.result?.repairs;
    if (!list?.length) return `<p class="mut">Please check your repair first.</p><a class="btn" href="#check">Check My Repair</a>`;
    return list.map((r) => `${statusCard(r)}
      <div class="card"><dl><dt>Ticket</dt><dd>${esc(r.ticket)}</dd><dt>Device</dt><dd>${esc(r.device)}</dd><dt>Repair</dt><dd>${esc(r.repair)}</dd><dt>Payment</dt><dd>${payPill(r.paid)}</dd></dl></div>
      <div class="card"><h3>Progress</h3>${steps(r)}</div>
      ${r.tone === 'ready' ? `<div class="note"><b>Pick up:</b> ${esc(openNow().h[1])} today at 3025 Artesia Blvd STE 101. Bring your receipt or ID.</div>` : ''}`).join('')
      + `${callText}<a class="btn" href="${store.get('pe_token') ? '#account' : '#signin'}">Sign in for details and receipts</a>`;
  }],

  signin: ['My Account', () => `<h1>Sign in</h1><p class="mut">No password. We’ll email you a 6-digit code. Use the email you gave us at check-in.</p>
    <form id="fEmail" class="card" novalidate style="display:flex;flex-direction:column;gap:14px">
      <div><label for="em">Email</label><input id="em" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" value="${esc(S.email)}"></div>
      <div class="err" id="eEmail" role="alert"></div><button class="btn" id="bEmail">Email me a code</button>
      <p class="mut">Don’t have an email on file? Call or text us at ${SHOP.phone}.</p></form>`],

  code: ['Enter code', () => `<h1>Check your email</h1><p class="mut">If ${esc(S.email || 'that email')} is on file, we sent a 6-digit code. It expires in 10 minutes. Check your spam folder too.</p>
    <form id="fCode" class="card" novalidate style="display:flex;flex-direction:column;gap:14px">
      <div><label for="otp">6-digit code</label><input id="otp" class="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••"></div>
      <div class="err" id="eCode" role="alert"></div><button class="btn" id="bCode">Sign in</button>
      <button type="button" class="btn sec" data-go="signin">Use a different email</button></form>`],

  account: ['My Account', () => {
    const m = S.me;
    if (!m) return `<p class="mut">Loading your account…</p>`;
    return `<h1>Hi, ${esc(m.firstName)}</h1><p class="mut">Everything here is view only. To change anything, call or text us.</p>
    <div class="card"><h2>${m.current.length > 1 ? 'Current repairs' : 'Current repair'}</h2>${m.current.length ? `<div class="list">${m.current.map((t) => `<button class="row" data-t="${esc(t.id)}"><b>${esc(t.device)}</b><span class="r">${payPill(t.paid)}</span><span class="s">${esc(t.repair)} · ${esc(t.ticket)}</span><span class="s" style="text-align:end;color:var(--o);font-weight:700">${esc(t.headline)}</span></button>`).join('')}</div>` : '<p class="mut">No repairs in the shop right now.</p>'}</div>
    <div class="card"><h2>History</h2>${m.history.length ? `<div class="list">${m.history.map((h) => `<button class="row" data-${h.kind === 'Repair' ? 't' : 'i'}="${esc(h.id)}"><b>${esc(h.kind === 'Repair' ? h.device : h.item)}</b><span class="r">${money(h.total)}</span><span class="s">${esc(h.kind)}${h.kind === 'Repair' ? ' · ' + esc(h.repair) : ''}</span><span class="s" style="text-align:end">${esc(fmtDate(h.date))}</span></button>`).join('')}</div>` : '<p class="mut">No past repairs or purchases yet.</p>'}</div>
    <div class="card"><h3>Notifications</h3><p class="mut">Ready alerts go to your email. You can also get them on this device:</p><button class="btn sec" style="margin-top:10px" id="pn">${esc(pushLabel())}</button><div class="err" id="ePush" role="alert"></div></div>
    <button class="btn sec" id="signout">Sign out</button>`;
  }],

  repair: ['Repair details', () => {
    const t = S.detail;
    if (!t) return `<p class="mut">Loading…</p>`;
    if (t.invoice) return `<div class="status done"><div class="k">Purchase</div><div class="v">Purchased</div><span class="pill">${t.balanceDue ? 'Balance due ' + money(t.balanceDue) : '✓ Paid'}</span></div>
      <div class="card"><dl><dt>Invoice</dt><dd>${esc(t.invoice)}</dd><dt>Date</dt><dd>${esc(fmtDate(t.date))}</dd></dl></div>${receipt(t, true)}`;
    const w = t.warranty.until ? `Until ${fmtDate(t.warranty.until)}` : `Starts at pickup (${t.warranty.days} days)`;
    return `${statusCard(t)}
      <div class="card"><dl><dt>Ticket</dt><dd>${esc(t.ticket)}</dd><dt>Device</dt><dd>${esc(t.device)}</dd><dt>Repair</dt><dd>${esc(t.repair)}</dd><dt>Checked in</dt><dd>${esc(fmtDate(t.checkedInAt, true))}</dd>${t.pickedUpAt ? `<dt>Picked up</dt><dd>${esc(fmtDate(t.pickedUpAt))}</dd>` : ''}<dt>Warranty</dt><dd>${esc(w)}</dd></dl></div>
      ${receipt(t.receipt, t.paid)}
      ${t.checkin ? `<div class="card"><h3>What you told us at check-in</h3><dl>${t.checkin.answers.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>${t.checkin.problem ? `<p class="mut" style="margin-top:10px">Problem described: “${esc(t.checkin.problem)}”</p>` : ''}</div>
      <div class="card"><h3>Terms you signed</h3><p><b>${t.checkin.termsSignedAt ? 'Signed ' + esc(fmtDate(t.checkin.termsSignedAt, true)) : 'Signed at check-in'}</b></p>${t.checkin.termsText ? `<details><summary>View terms</summary><div class="terms"><p>${esc(t.checkin.termsText)}</p></div></details>` : ''}</div>` : ''}
      <p class="mut" style="text-align:center">View only. To change anything, call or text us at ${SHOP.phone}.</p>`;
  }],

  store: ['Call / Text / Directions', () => `${hero()}
    <div class="row2"><a class="btn" href="${SHOP.tel}">Call</a><a class="btn" href="${SHOP.sms}">Text</a></div>
    <p class="mut" style="text-align:center">${SHOP.phone}</p>
    <a class="btn sec" href="${SHOP.maps}" target="_blank" rel="noopener">Get directions</a>
    <div class="card"><h3>Address</h3><p>3025 Artesia Blvd STE 101<br>Torrance, CA 90504</p></div>
    <div class="card"><h3>Hours</h3><table class="hrs">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<tr class="${i === openNow().d ? 'today' : ''}"><td>${SHOP.hours[i][0]}</td><td>${SHOP.hours[i][1]}</td></tr>`).join('')}</table></div>
    <div class="card"><h3>Email</h3><p>info@phoneelectrik.com</p></div>`],
};

function receipt(r, paid) {
  return `<div class="card"><h3>Receipt</h3><div class="list">${r.items.map((i) => `<div class="row" style="cursor:default"><span>${esc(i.name)}</span><span class="r">${money(i.price)}</span></div>`).join('')}
    <div class="row" style="cursor:default"><b>Total</b><b class="r">${money(r.total)}</b></div>
    <div class="row" style="cursor:default"><b>Balance due</b><b class="r" style="color:${r.balanceDue ? 'var(--o)' : 'var(--ok)'}">${money(r.balanceDue)}</b></div></div></div>`;
}

const NEEDS_LOGIN = new Set(['account', 'repair']);
async function show() {
  let k = location.hash.slice(1);
  if (!V[k]) k = 'home';
  if (NEEDS_LOGIN.has(k) && !store.get('pe_token')) { location.replace('#signin'); return; }
  $('ttl').textContent = V[k][0];
  $('hdr').hidden = k === 'home';
  $('view').innerHTML = V[k][1]();
  scrollTo(0, 0);
  if (k === 'account' && !S.me) {
    const r = await api('/me', { auth: true });
    if (!r.ok) { location.replace('#signin'); return; }
    S.me = r.data; if (location.hash === '#account') $('view').innerHTML = V.account[1]();
  }
}
const go = (k) => (location.hash === '#' + k ? show() : (location.hash = k));
addEventListener('hashchange', show);
$('back').addEventListener('click', () => {
  const k = location.hash.slice(1);
  go({ status: 'check', code: 'signin', repair: 'account', account: 'home' }[k] || 'home');
});

async function openDetail(kind, id) {
  S.detail = null; go('repair');
  const r = await api(`/me/${kind}/${encodeURIComponent(id)}`, { auth: true });
  if (r.ok) { S.detail = r.data; if (location.hash === '#repair') $('view').innerHTML = V.repair[1](); }
  else go('account');
}

// ---- Push notifications ----
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function pushLabel() {
  if (!pushSupported()) return /iPhone|iPad/.test(navigator.userAgent) ? 'Add to Home Screen first to get notifications' : 'Notifications not supported on this browser';
  if (Notification.permission === 'granted' && store.get('pe_push') === '1') return '✓ Notifications on for this device';
  if (Notification.permission === 'denied') return 'Notifications are blocked in your settings';
  return 'Turn on notifications';
}
async function turnOnPush() {
  const e = $('ePush');
  if (!pushSupported()) { e.textContent = 'On iPhone: tap Share ⬆︎ → “Add to Home Screen”, open the app from your home screen, then turn on notifications.'; return; }
  const { data } = await api('/push/public-key');
  if (!data.publicKey) { e.textContent = 'Notifications are not set up yet. You’ll still get emails.'; return; }
  if ((await Notification.requestPermission()) !== 'granted') { e.textContent = 'Notifications were not allowed. You’ll still get emails.'; $('pn').textContent = pushLabel(); return; }
  const reg = await navigator.serviceWorker.ready;
  const key = Uint8Array.from(atob(data.publicKey.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - data.publicKey.length % 4) % 4)), (c) => c.charCodeAt(0));
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const r = await api('/push/subscribe', { method: 'POST', body: sub.toJSON(), auth: true });
  if (r.ok) { store.set('pe_push', '1'); $('pn').textContent = pushLabel(); } else e.textContent = r.data.error || 'Could not turn on notifications.';
}

// ---- Clicks and forms ----
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button,a');
  if (!b) return;
  if (b.dataset.by) { S.by = b.dataset.by; show(); return; }
  if (b.dataset.t) { openDetail('tickets', b.dataset.t); return; }
  if (b.dataset.i) { openDetail('invoices', b.dataset.i); return; }
  if (b.dataset.go === 'install') { $('install').hidden = !$('install').hidden; return; }
  if (b.dataset.go) { go(b.dataset.go); return; }
  if (b.id === 'pn') { turnOnPush().catch(() => { $('ePush').textContent = 'Could not turn on notifications. You’ll still get emails.'; }); return; }
  if (b.id === 'signout') { store.set('pe_token', null); store.set('pe_push', null); S.me = null; go('home'); }
});

async function busy(btnId, fn) {
  const b = $(btnId); const label = b.textContent; b.disabled = true; b.textContent = 'Please wait…';
  try { await fn(); } finally { if (document.body.contains(b)) { b.disabled = false; b.textContent = label; } }
}

document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = ev.target;
  if (f.id === 'fCheck') busy('bCheck', async () => {
    const e = $('eCheck'); e.textContent = '';
    let body;
    if (S.by === 'phone') {
      const ph = $('ph').value.replace(/\D/g, ''), ln = $('vf').value.trim();
      if (ph.length < 10 || !ln) { e.textContent = 'Please enter your full phone number and last name.'; return; }
      body = { phone: ph, lastName: ln };
    } else {
      const tk = $('tk').value.trim(), v = $('vf').value.trim();
      if (!tk || !v) { e.textContent = 'Please fill in both boxes.'; return; }
      if (S.by === 'ph4' && !/^\d{4}$/.test(v)) { e.textContent = 'Enter exactly 4 digits.'; return; }
      body = S.by === 'ph4' ? { ticket: tk, phoneLast4: v } : { ticket: tk, lastName: v };
    }
    const r = await api('/status', { method: 'POST', body });
    if (!r.ok) { e.textContent = r.data.error || 'Something went wrong.'; return; }
    S.result = r.data; go('status');
  });
  if (f.id === 'fEmail') busy('bEmail', async () => {
    const e = $('eEmail'), v = $('em').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { e.textContent = 'Please enter a valid email.'; return; }
    const r = await api('/auth/request-code', { method: 'POST', body: { email: v } });
    if (!r.ok) { e.textContent = r.data.error || 'Something went wrong.'; return; }
    S.email = v; go('code');
  });
  if (f.id === 'fCode') busy('bCode', async () => {
    const e = $('eCode'), v = $('otp').value.trim();
    if (!/^\d{6}$/.test(v)) { e.textContent = 'Enter the 6-digit code.'; return; }
    const r = await api('/auth/verify', { method: 'POST', body: { email: S.email, code: v } });
    if (!r.ok) { e.textContent = r.data.error || 'That code didn’t work.'; return; }
    store.set('pe_token', r.data.token); S.me = null; go('account');
  });
});

// Installable app: offline shell + push notifications.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
api('/shop').then((r) => { if (r.ok) { S.shop = r.data; if (location.hash === '#check') show(); } });
show();
