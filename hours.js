/* Phone ElectriK store hours, shared by every page. This is the ONLY place to change them.
   HOLIDAYS repeat by themselves every year (month-day). null = closed, [10,16] = 10 AM to 4 PM. */
(function () {
  var WEEK = [[10, 18], [9, 20], [9, 20], [9, 20], [9, 20], [9, 20], [9, 20]]; // Sunday first
  var HOLIDAYS = {
    '12-24': { name: 'Christmas Eve', season: 'Christmas', greet: 'Happy Holidays', open: [10, 16] },
    '12-25': { name: 'Christmas Day', season: 'Christmas', greet: 'Happy Holidays', open: null },
    '12-31': { name: 'New Year\u2019s Eve', season: 'New Year\u2019s', greet: 'Happy New Year', open: [10, 16] },
    '01-01': { name: 'New Year\u2019s Day', season: 'New Year\u2019s', greet: 'Happy New Year', open: null }
  };
  // Other closed days, by exact date ('2027-07-04'). Shown only as "Closed", starting a week before.
  // Add a date only after the owner has confirmed it.
  var CLOSED_DATES = ['2027-03-09'];
  CLOSED_DATES.forEach(function (d) { HOLIDAYS[d] = { season: 'Special', greet: 'Thank you', open: null, once: true }; });
  var ONCE_DAYS = 7;
  // Season: December 1 through January 1, every year. On January 2 it is all gone.
  // The bar at the top of every page and the holiday box are up all season.
  // The pop-up comes NEAR days before a holiday, each time someone opens or reloads the website, or comes
  // back to it after AWAY minutes. It does not repeat while they go from page to page.
  var NEAR = 3, AWAY = 5;
  // Wording rule: say we are closed for the holiday. Never say nobody is at the store.
  var REPLY = ' Call or text anytime. If we\u2019re closed, we\u2019ll get back to you when we reopen.';
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function two(n) { return (n < 10 ? '0' : '') + n; }
  function time(h) { var m = Math.round(h % 1 * 60), x = Math.floor(h); return (x % 12 || 12) + (m ? ':' + two(m) : '') + ' ' + (x < 12 ? 'AM' : 'PM'); }
  function range(o) { return o ? time(o[0]) + ' \u2013 ' + time(o[1]) : 'Closed'; }

  // The date and time at the shop, wherever the visitor is.
  function shopNow() {
    var v = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false })
      .formatToParts(new Date()).forEach(function (p) { v[p.type] = +p.value; });
    return { base: Date.UTC(v.year, v.month - 1, v.day), hour: v.hour % 24 + v.minute / 60 };
  }
  function day(base, ahead) {
    var d = new Date(base + ahead * 864e5), iso = d.toISOString().slice(0, 10), hol = HOLIDAYS[iso] || HOLIDAYS[iso.slice(5)];
    return {
      ahead: ahead, iso: iso, hol: hol, open: hol ? hol.open : WEEK[d.getUTCDay()],
      week: DAYS[d.getUTCDay()], date: MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate()
    };
  }
  function nextOpen(now) {
    for (var i = 0, d; i < 30; i++) { d = day(now.base, i); if (d.open && (i || now.hour < d.open[0])) return d; }
  }
  function when(d) { return d.ahead === 0 ? 'today' : d.ahead === 1 ? 'tomorrow' : d.week; }

  function status(now) {
    var t = day(now.base, 0), n = nextOpen(now);
    if (t.open && now.hour >= t.open[0] && now.hour < t.open[1]) return { open: true, s: 'Open now', m: 'Closes at ' + time(t.open[1]) + ' today' + (t.hol ? ' (' + t.hol.name + ')' : '') };
    var why = ''; // closed on the days in between: say which holiday it is
    for (var i = 1, d; i < n.ahead; i++) { d = day(now.base, i); if (d.hol) { why = ' (closed ' + when(d) + (d.hol.name ? ' for ' + d.hol.name : '') + ')'; break; } }
    return { open: false, s: t.hol && !t.open ? (t.hol.name ? 'Closed for ' + t.hol.name : 'Closed today') : 'Closed now', m: 'Opens ' + when(n) + ' at ' + time(n.open[0]) + why };
  }

  // What to announce now: the December holidays all season long, and any other closed day when it is near.
  function season(now) {
    var d = new Date(now.base), on = d.getUTCMonth() === 11 || (d.getUTCMonth() === 0 && d.getUTCDate() === 1);
    return holidays(now, 31).filter(function (x) { return x.hol.once || on; });
  }

  // Holidays still ahead of us within the next `days` days (a short day drops off once it is over).
  function holidays(now, days) {
    var out = [], seen = {};
    for (var i = 0; i <= days; i++) { var d = day(now.base, i), id = d.hol && (d.hol.once ? d.iso : d.hol.name); if (id && !seen[id] && !(i === 0 && d.open && now.hour >= d.open[1])) { seen[id] = 1; if (!d.hol.once || i <= ONCE_DAYS) out.push(d); } }
    return out;
  }
  function rows(list) {
    return list.map(function (d) {
      return '<li><span>' + (d.hol.name ? '<b>' + d.hol.name + '</b> ' + d.week.slice(0, 3) : '<b>' + d.week) + ', ' + d.date + (d.hol.name ? '' : '</b>') + '</span> <b class="' + (d.open ? '' : 'pe-shut') + '">' + range(d.open) + '</b></li>';
    }).join('');
  }
  function set(el, html) { if (el && el._pe !== html) { el.innerHTML = html; el._pe = html; } }

  // Just the nearest holiday (Christmas first, then New Year's), and anything else that is close.
  function nearest(list) { return list.filter(function (x) { return x.hol.season === list[0].hol.season || x.ahead <= NEAR; }); }
  function title(list) { return (list.every(function (x) { return x.hol.season === list[0].hol.season; }) ? list[0].hol.season : 'Holiday') + ' Hours'; }

  // Thin bar at the very top of every page. Tapping it opens the full list on the contact page.
  function bar(soon) {
    var b = document.getElementById('pe-bar'), head = document.querySelector('header') || document.body, had = !!b;
    if (!soon.length) { if (b) b.parentNode.removeChild(b); }
    else {
      if (!b) { b = document.createElement('a'); b.id = 'pe-bar'; b.href = 'contact.html#holiday-hours'; head.insertBefore(b, head.firstChild);
        if (head === document.body && getComputedStyle(head).display === 'flex') b.className = 'pe-float';
      }
      var list = nearest(soon);
      set(b, '<b>' + title(list) + ':</b> ' + list.map(function (d) { return '<span>' + d.week.slice(0, 3) + ', ' + d.date + ' <b>' + range(d.open) + '</b></span>'; }).join(' &middot; '));
      if (b.className) head.style.paddingTop = b.offsetHeight + 'px';
    }
    if (had !== !!soon.length) { // let the page make room for the taller header
      var e = document.createEvent('Event'); e.initEvent('resize', false, false); window.dispatchEvent(e);
    }
  }

  // Holiday box: goes up and comes down by itself.
  function box(soon) {
    var b = document.getElementById('pe-holiday'), at = document.getElementById('qinfo') || document.getElementById('today') || document.querySelector('[data-holiday-after]');
    if (soon.length && !b && at) { b = document.createElement('div'); b.id = 'pe-holiday'; at.parentNode.insertBefore(b, at.nextSibling); }
    if (b) {
      b.hidden = !soon.length;
      var shut = soon.some(function (d) { return !d.open; });
      set(b, '<p>' + (soon.every(function (d) { return d.hol.once; }) ? 'Special' : 'Holiday') + ' Hours</p><ul>' + rows(soon) + '</ul><small>Normal hours all other days.' + (shut ? REPLY : '') + '</small>');
    }
  }

  function run() {
    var now = shopNow(), r = status(now), el;
    if ((el = document.getElementById('oc-top'))) {
      el.className = 'oc-top ' + (r.open ? 'is-open' : 'is-closed');
      set(el.querySelector('.oc-t'), '<b>' + r.s + '</b> &middot; ' + r.m);
    }
    var f = document.querySelector('.ft-small');
    if (f) set(f, f.innerHTML.replace(/20\d\d/, Math.max(2027, new Date().getFullYear())));
    set(document.querySelector('#qinfo .oh'), '<span class="' + (r.open ? 'oh-open' : 'oh-closed') + '">' + r.s + '</span> &middot; ' + r.m);
    set(document.getElementById('today'), '<span class="' + (r.open ? 'is-open' : 'is-closed') + '">' + r.s + '</span> &middot; ' + r.m);

    var soon = season(now);
    bar(soon); box(soon);
    // Every holiday in the coming year (contact page).
    set(document.getElementById('pe-year'), rows(holidays(now, 366)));
  }

  // When this visitor was last on the site, in this tab only.
  function left() { try { sessionStorage.setItem('peLeft', Date.now()); } catch (e) {} }
  function justHere() { try { return Date.now() - sessionStorage.getItem('peLeft') < AWAY * 6e4; } catch (e) { return false; } }
  // True when they only moved from one of our pages to another (or pressed Back).
  function samePerson() {
    var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], old = performance.navigation || {};
    var type = n ? n.type : ['navigate', 'reload', 'back_forward'][old.type];
    if (type === 'reload' || !justHere()) return false;
    return type === 'back_forward' || document.referrer.indexOf(location.protocol + '//' + location.host + '/') === 0;
  }

  // Pop-up: see "Season" at the top for when it shows.
  function popup() {
    var now = shopNow(), list = season(now), up = document.getElementById('pe-cover') || document.getElementById('pe-pop');
    if (up) up.parentNode.removeChild(up);
    if (!list.length || list[0].ahead > NEAR) return;
    var hol = list[0].hol;
    list = nearest(list);
    var modern = !!(window.HTMLDialogElement && HTMLDialogElement.prototype.showModal);
    var r = status(now), d = document.createElement(modern ? 'dialog' : 'div');
    d.id = 'pe-pop'; d.setAttribute('aria-labelledby', 'pe-pop-t');
    d.innerHTML = '<h2 id="pe-pop-t">' + title(list) + '</h2><ul>' + rows(list) + '</ul><p><b>' + r.s + '</b><br>' + r.m + '</p>' +
      '<small>' + (list.some(function (x) { return !x.open; }) ? REPLY : '') + '</small><p class="pe-greet">' + hol.greet + ' from Phone ElectriK!</p><button type="button">OK, got it</button>';
    if (modern) {
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      d.querySelector('button').onclick = function () { d.close(); };
      document.body.appendChild(d); d.showModal();
      return;
    }
    // Older phones and computers: the same pop-up on a plain dark cover.
    var cover = document.createElement('div'), shut = function () { if (cover.parentNode) cover.parentNode.removeChild(cover); };
    cover.id = 'pe-cover'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    cover.onclick = function (e) { if (e.target === cover) shut(); };
    document.addEventListener('keydown', function (e) { if (e.keyCode === 27) shut(); });
    cover.appendChild(d); document.body.appendChild(cover);
    d.querySelector('button').onclick = shut; d.querySelector('button').focus();
  }

  // Tell Google about the holidays too, next to the regular hours already on the page.
  function google() {
    var list = holidays(shopNow(), 366).map(function (d) {
      return { '@type': 'OpeningHoursSpecification', validFrom: d.iso, validThrough: d.iso, opens: d.open ? two(d.open[0]) + ':00' : '00:00', closes: d.open ? two(d.open[1]) + ':00' : '00:00' };
    });
    [].forEach.call(document.querySelectorAll('script[type="application/ld+json"]'), function (s) {
      if (s.textContent.indexOf('openingHoursSpecification') < 0) return;
      var j = JSON.parse(s.textContent); if (!j.openingHoursSpecification) return;
      // The first is the way Google documents it, the second is the schema.org way.
      j.openingHoursSpecification = [].concat(j.openingHoursSpecification, list);
      j.specialOpeningHoursSpecification = list; s.textContent = JSON.stringify(j);
    });
  }

  var css = document.createElement('style');
  css.textContent = '#pe-holiday{box-sizing:border-box;max-width:560px;width:calc(100% - 32px);margin:14px auto;padding:14px 16px;border:2px solid #F26522;border-radius:14px;background:#fff;color:#111;font-size:1rem;line-height:1.35;text-align:left}' +
    '#pe-holiday[hidden]{display:none}#pe-holiday p{margin:0 0 6px;font-size:1.15rem;font-weight:800;color:#111;text-align:center}' +
    '#pe-holiday ul,#pe-year{list-style:none;margin:0;padding:0}#pe-holiday li,#pe-year li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;padding:7px 0;border-top:1px solid #ddd;color:#111}' +
    '.pe-shut{color:#b42318}#pe-holiday small{display:block;margin-top:6px;font-size:.88rem;color:#444;text-align:center}#today{text-align:center}' +
    '#pe-pop{box-sizing:border-box;width:calc(100vw - 32px);max-width:420px;max-height:calc(100vh - 32px);overflow:auto;margin:auto;padding:24px 20px 20px;border:3px solid #F26522;border-radius:18px;background:#fff;color:#111;text-align:center;font-size:1.05rem;line-height:1.4}' +
    '#pe-bar{display:block;box-sizing:border-box;width:100%;margin:0;padding:8px 12px;background:#F26522;color:#111;font:500 15px/1.35 Inter,Arial,sans-serif;text-align:center;text-decoration:none}#pe-bar.pe-float{position:absolute;top:0;left:0}#pe-bar b{font-weight:800}#pe-bar span{white-space:nowrap}' +
    '#pe-cover{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;display:flex;padding:16px;background:rgba(0,0,0,.65)}' +
    '#pe-pop::backdrop{background:rgba(0,0,0,.65)}#pe-pop h2{margin:0 0 12px;font-size:1.7rem;font-weight:900;color:#111}#pe-pop ul{list-style:none;margin:0;padding:0}' +
    '#pe-pop li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;padding:11px 0;border-top:1px solid #ddd;text-align:left;color:#111}#pe-pop p{margin:0;padding:12px 0;border-top:1px solid #ddd;color:#111}' +
    '#pe-pop .pe-greet{padding:12px 0 0;border:0;font-weight:800;color:#C24E12}#pe-pop small{display:block;font-size:.92rem;color:#444}#pe-pop button{width:100%;margin-top:16px;padding:14px;border:0;border-radius:12px;background:#F26522;color:#111;font:inherit;font-weight:800;cursor:pointer}';
  document.head.appendChild(css);

  function safe(f) { try { f(); } catch (e) {} } // on any error the regular hours written in the page stay up
  // This file loads in the page's <head>, so the bar is there from the first moment and nothing jumps.
  var padded = false;
  function early() {
    var soon = season(shopNow()), head = document.querySelector('header');
    if (!document.getElementById('pe-bar') && (head || document.querySelector('body > .page > *'))) bar(soon);
    if (head && !padded && head.nextElementSibling) { // the whole header has loaded
      var q = document.getElementById('qbar'), home = /^\/(index(\.html)?)?$/.test(location.pathname);
      document.body.style.paddingTop = head.offsetHeight - (home && q && head.contains(q) ? q.offsetHeight : 0) + 'px';
      padded = true;
    }
    if (!document.getElementById('pe-holiday')) box(soon);
  }
  safe(early);
  if (document.readyState === 'loading' && window.MutationObserver) {
    var watch = new MutationObserver(function () { safe(early); });
    watch.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () { watch.disconnect(); });
  }
  function start() {
    safe(run); safe(google);
    if (!samePerson()) safe(popup);
    left();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  setInterval(function () { safe(run); }, 30000);
  document.addEventListener('visibilitychange', function () { 
    if (document.hidden) return left();
    safe(run);
    if (!justHere()) safe(popup);
  });
  window.addEventListener('pagehide', left);
})();
