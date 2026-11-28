/* =====================================================================
   SAHARA BITES — SITE SETTINGS
   The ONE file to edit for contact info, the menu, and checkout links.
   Every page reads from here, so a change shows up on every page.
   ===================================================================== */
var SITE = {

  phoneDisplay: "424-362-9312",
  phoneSms:     "+14243629312",          // used for Text links (country code +1)
  email:        "info.dubaichoco@gmail.com",
  instagram:    "premiumdubaichocolate", // handle without the @
  tiktok:       "",                      // handle without the @ (leave "" to hide TikTok)

  /* ----- MENU -----
     Each collection (Dubai chocolate, chamoy, clothes...) is its own page.
     To add one: copy the "dubai-chocolate" folder (a full shop page) or the
     "chamoy" folder (a coming-soon page), rename it, edit the words inside,
     then add ONE line here, like:
       { title: "Clothes", href: "clothes/" },
     Add  soon: true  to show a small "Coming soon" tag next to it. */
  pages: [
    { title: "Home",            href: "" },
    { title: "Dubai Chocolate", href: "dubai-chocolate/" },
    { title: "Chamoy",          href: "chamoy/", soon: true },
    { title: "Contact",         href: "contact/" }
  ],

  /* ----- ONLINE CHECKOUT (Square) -----
     Products, prices and deals live in shop/catalog.mjs.
     Set this to true once Square is connected on Cloudflare. */
  checkoutLive: true
};

/* =====================================================================
   You don't need to edit anything below this line.
   ===================================================================== */
(function () {
  var script = document.currentScript;
  var ROOT = script ? new URL(".", script.src).href : "/";
  var here = location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");

  /* On saharabites.com (and GitHub Pages) folder links like "menu/" work.
     Anywhere else (a preview, or a file opened on a computer) use "menu/index.html". */
  var PRETTY = /(^|\.)saharabites\.com$|\.workers\.dev$|\.pages\.dev$|\.github\.io$/.test(location.hostname);
  function pageUrl(u) { return (!PRETTY && /\/$/.test(u)) ? u + "index.html" : u; }
  if (!PRETTY) {
    document.querySelectorAll("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      var m = h && h.match(/^((?:\.\.\/|\.\/|[a-z-]+\/)+)(#.*)?$/i);
      if (m) a.setAttribute("href", m[1] + "index.html" + (m[2] || ""));
    });
  }

  function sms(msg) { return "sms:" + SITE.phoneSms + (msg ? "?&body=" + encodeURIComponent(msg) : ""); }
  var links = {
    sms: sms("Hi Sahara Bites! "),
    email: "mailto:" + SITE.email,
    instagram: SITE.instagram ? "https://www.instagram.com/" + SITE.instagram + "/" : "",
    tiktok: SITE.tiktok ? "https://www.tiktok.com/@" + SITE.tiktok : ""
  };
  var texts = { phone: SITE.phoneDisplay, email: SITE.email, instagram: "@" + SITE.instagram, tiktok: "@" + SITE.tiktok };
  var icons = {
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3 7 9 6 9-6"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>'
  };

  /* ---- Menu ---- */
  var nav = document.getElementById("site-nav");
  var btn = document.querySelector(".menu-btn");
  if (nav) {
    var html = "<ul>";
    SITE.pages.forEach(function (p) {
      var url = new URL(p.href, ROOT).href;
      var current = url === here ? ' aria-current="page"' : "";
      html += '<li><a href="' + pageUrl(url) + '"' + current + ">" + p.title +
              (p.soon ? ' <span class="soon">Coming soon</span>' : "") + "</a></li>";
    });
    html += '<li class="drawer-note">Text ' + SITE.phoneDisplay + ' · Text only, please — no calls.</li>';
    nav.innerHTML = html + "</ul>";
  }
  /* Computer menu bar (shown on wide screens by styles.css) */
  var headerWrap = document.querySelector(".site-header .wrap");
  if (headerWrap && nav) {
    var top = document.createElement("nav");
    top.className = "top-nav";
    top.setAttribute("aria-label", "Main");
    top.innerHTML = SITE.pages.map(function (p) {
      var url = new URL(p.href, ROOT).href;
      return '<a href="' + pageUrl(url) + '"' + (url === here ? ' aria-current="page"' : "") + ">" + p.title +
             (p.soon ? ' <span class="soon">· Soon</span>' : "") + "</a>";
    }).join("");
    var orderBtn = headerWrap.querySelector(".header-order");
    headerWrap.insertBefore(top, orderBtn || btn);
  }
  if (btn && nav) {
    btn.hidden = false;
    var setOpen = function (open) {
      nav.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    btn.addEventListener("click", function () { setOpen(nav.hidden); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  }

  /* ---- Footer (same on every page) ---- */
  var footer = document.getElementById("site-footer");
  if (footer) {
    var shop = SITE.pages.filter(function (p) { return p.href; }).map(function (p) {
      return '<li><a href="' + pageUrl(new URL(p.href, ROOT).href) + '">' + p.title + (p.soon ? " (coming soon)" : "") + "</a></li>";
    }).join("");
    var contact = [
      ["sms", "Text " + SITE.phoneDisplay],
      ["email", SITE.email],
      ["instagram", "Instagram"],
      ["tiktok", "TikTok"]
    ].filter(function (i) { return links[i[0]]; }).map(function (i) {
      var ext = (i[0] === "instagram" || i[0] === "tiktok") ? ' rel="noopener"' : "";
      return '<li><a href="' + links[i[0]] + '"' + ext + ">" + icons[i[0]] + i[1] + "</a></li>";
    }).join("");
    footer.innerHTML =
      '<div class="wrap">' +
        '<div class="footer-grid">' +
          '<div class="f-brand"><span class="brand-name">Sahara Bites</span>' +
            "<p>A small online business from Torrance, CA. Now selling authentic Dubai chocolate, with more on the way. Order online anytime; shipping available.</p>" +
            '<p>Follow @' + SITE.instagram + ' on Instagram for updates and our next event.</p><p class="f-note">Text only, please — no calls.</p></div>' +
          '<div class="f-col"><h4>Pages</h4><ul>' + shop + "</ul></div>" +
          '<div class="f-col"><h4>Contact</h4><ul>' + contact + "</ul></div>" +
        "</div>" +
        '<div class="f-bottom"><span>&copy; ' + new Date().getFullYear() + " Sahara Bites · Torrance, CA</span>" +
          '<span><a href="' + pageUrl(new URL("links/", ROOT).href) + '">All links</a> · <a href="' + pageUrl(new URL("card/", ROOT).href) + '">Digital business card</a></span></div>' +
      "</div>";
  }

  /* ---- Fill  data-link="sms|email|instagram|tiktok", data-icon and data-text ---- */
  document.querySelectorAll("[data-link]").forEach(function (el) {
    var href = links[el.getAttribute("data-link")];
    if (!href) { (el.closest("[data-hide-empty]") || el).remove(); return; }
    el.href = href;
  });
  document.querySelectorAll("[data-icon]").forEach(function (el) { el.innerHTML = icons[el.getAttribute("data-icon")] || ""; });
  document.querySelectorAll("[data-text]").forEach(function (el) { el.textContent = texts[el.getAttribute("data-text")] || ""; });


})();

/* =====================================================================
   Slideshow (menu & events): flips on its own every few seconds.
   Pauses while someone touches/hovers it, when it's off screen,
   or when the pause button is pressed. Swipe or arrows to move by hand.
   ===================================================================== */
(function () {
  document.querySelectorAll(".carousel").forEach(function (car) {
    var track = car.querySelector(".car-track");
    var slides = Array.prototype.slice.call(car.querySelectorAll(".car-slide"));
    var sec = car.closest("section") || car.parentNode;
    var prev = sec.querySelector(".car-prev"), next = sec.querySelector(".car-next"), pauseBtn = sec.querySelector(".car-pause");
    var dotsBox = car.querySelector(".car-dots");
    var interval = parseInt(car.getAttribute("data-interval"), 10) || 4500;
    if (!track || slides.length < 2) return;

    function target(i) {
      var s = slides[i];
      var center = getComputedStyle(s).scrollSnapAlign.indexOf("center") !== -1;
      var left = center ? s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2 : s.offsetLeft;
      return Math.max(0, Math.min(left, track.scrollWidth - track.clientWidth));
    }
    function current() {
      var best = 0, dist = Infinity;
      slides.forEach(function (_, i) { var d = Math.abs(target(i) - track.scrollLeft); if (d < dist) { dist = d; best = i; } });
      return best;
    }
    function atEnd() { return track.scrollLeft >= track.scrollWidth - track.clientWidth - 4; }
    function go(i) {
      var n = slides.length;
      i = (i + n) % n;
      track.scrollTo({ left: target(i), behavior: "smooth" });
    }

    /* dots */
    var dots = slides.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button"; b.tabIndex = -1;
      b.setAttribute("aria-label", "Go to slide " + (i + 1));
      b.addEventListener("click", function () { go(i); hold(); });
      dotsBox && dotsBox.appendChild(b);
      return b;
    });
    var ticking = false;
    function mark() {
      var c = atEnd() ? slides.length - 1 : current();
      dots.forEach(function (d, i) { d.setAttribute("aria-current", i === c ? "true" : "false"); });
      var t = sec.querySelector("[data-cap-title]"), sub = sec.querySelector("[data-cap-sub]"), cnt = sec.querySelector("[data-cap-count]");
      if (t && slides[c].getAttribute("data-title")) t.innerHTML = slides[c].getAttribute("data-title");
      if (sub && slides[c].getAttribute("data-sub")) sub.innerHTML = slides[c].getAttribute("data-sub");
      if (cnt) cnt.textContent = String(c + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
      ticking = false;
    }
    track.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
    window.addEventListener("resize", mark);
    mark();

    /* autoplay */
    var paused = car.getAttribute("data-autoplay") === "off", hovering = false, visible = true, holdUntil = 0;
    function hold() { holdUntil = Date.now() + 8000; }
    function step() {
      if (paused || hovering || !visible || document.hidden || Date.now() < holdUntil) return;
      if (atEnd()) go(0); else go(current() + 1);
    }
    setInterval(step, interval);

    prev && prev.addEventListener("click", function () { go(current() - 1); hold(); });
    next && next.addEventListener("click", function () { if (atEnd()) go(0); else go(current() + 1); hold(); });
    pauseBtn && pauseBtn.addEventListener("click", function () {
      paused = !paused;
      pauseBtn.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
      pauseBtn.innerHTML = paused
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    });
    car.addEventListener("mouseenter", function () { hovering = true; });
    car.addEventListener("mouseleave", function () { hovering = false; });
    car.addEventListener("touchstart", hold, { passive: true });
    car.addEventListener("focusin", hold);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.3 }).observe(car);
    }
  });
})();
