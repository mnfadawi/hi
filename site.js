/* =====================================================================
   SAHARA BITES — SITE SETTINGS
   This is the ONE file to edit for contact info, the menu, and Stripe.
   Every page reads from here, so a change shows up on every page.
   ===================================================================== */
var SITE = {

  phoneDisplay: "424-362-9312",
  phoneSms:     "+14243629312",          // used for Text links (country code +1)
  email:        "mnfadawi@gmail.com",
  instagram:    "premiumdubaichocolate", // handle without the @
  tiktok:       "",                      // handle without the @ (leave "" to hide TikTok)

  /* ----- HAMBURGER MENU -----
     To add a page: copy the "coming-soon" folder, rename it (like "chamoy"),
     edit the words inside, then add ONE line here, like:
       { title: "Chamoy", href: "chamoy/" },
     Add  soon: true  to show a little "Soon" tag next to it. */
  pages: [
    { title: "Home",    href: "" },
    { title: "Menu",    href: "menu/" },
    { title: "Order",   href: "order/" },
    { title: "Contact", href: "contact/" },
    { title: "Chamoy",  href: "coming-soon/", soon: true }
  ],

  /* ----- STRIPE "BUY NOW" LINKS -----
     Paste each Stripe Payment Link between the quotes.
     If a link is empty, that button turns into "Text to order" instead. */
  stripe: {
    "pistachio-55":    "",   // Pistachio Small 55g — $5
    "pistachio-100":   "",   // Pistachio Medium 100g — $8
    "pistachio-120":   "",   // Pistachio Medium-Large 120g — $10
    "pistachio-200":   "",   // Pistachio Large 200g — $12
    "biscoff-200":     "",   // Biscoff / Lotus Large 200g — $12
    "dark-200":        "",   // Dark Large 200g — $12
    "mango-200":       "",   // Mango Large 200g — $12
    "deal-55":         "",   // 2 Small 55g — $9
    "deal-100":        "",   // 2 Medium 100g — $15
    "deal-120":        "",   // 2 Medium-Large 120g — $18
    "deal-200":        ""    // 2 Large 200g (mix flavors) — $20
  }
};

/* =====================================================================
   You don't need to edit anything below this line.
   ===================================================================== */
(function () {
  var script = document.currentScript;
  var ROOT = script ? new URL(".", script.src).href : "/";   // the site's home folder
  var here = location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");

  /* On the real site (saharabites.com / GitHub Pages) folder links like "menu/" work.
     Anywhere else (a preview, or a file opened on a computer) point them at "menu/index.html". */
  var PRETTY = /(^|\.)saharabites\.com$|\.github\.io$/.test(location.hostname);
  function pageUrl(u) { return (!PRETTY && /\/$/.test(u)) ? u + "index.html" : u; }
  if (!PRETTY) {
    document.querySelectorAll("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      if (/^(\.\.\/|\.\/|[a-z-]+\/)*$/i.test(h) && h !== "") a.setAttribute("href", h + "index.html");
    });
  }

  var smsHref = "sms:" + SITE.phoneSms;
  function smsWithText(msg) { return smsHref + "?&body=" + encodeURIComponent(msg); }
  var links = {
    sms: smsWithText("Hi Sahara Bites! "),
    email: "mailto:" + SITE.email,
    instagram: SITE.instagram ? "https://www.instagram.com/" + SITE.instagram + "/" : "",
    tiktok: SITE.tiktok ? "https://www.tiktok.com/@" + SITE.tiktok : ""
  };
  var texts = {
    phone: SITE.phoneDisplay,
    email: SITE.email,
    instagram: "@" + SITE.instagram,
    tiktok: "@" + SITE.tiktok
  };

  var icons = {
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>'
  };
  window.SB_ICONS = icons;

  /* ---- Hamburger menu ---- */
  var nav = document.getElementById("site-nav");
  var btn = document.querySelector(".menu-btn");
  if (nav) {
    var html = "<ul>";
    SITE.pages.forEach(function (p) {
      var url = new URL(p.href, ROOT).href;
      var current = url === here ? ' aria-current="page"' : "";
      html += '<li><a href="' + pageUrl(url) + '"' + current + ">" + p.title +
              (p.soon ? ' <span class="soon">Soon</span>' : "") + "</a></li>";
    });
    nav.innerHTML = html + "</ul>";
  }
  if (btn && nav) {
    btn.hidden = false;
    function setOpen(open) {
      nav.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    btn.addEventListener("click", function () { setOpen(nav.hidden); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  }

  /* ---- Footer (same on every page) ---- */
  var footer = document.getElementById("site-footer");
  if (footer) {
    var items = [
      ["sms", "Text " + SITE.phoneDisplay],
      ["email", "Email"],
      ["instagram", "Instagram"],
      ["tiktok", "TikTok"]
    ].filter(function (i) { return links[i[0]]; }).map(function (i) {
      var ext = (i[0] === "instagram" || i[0] === "tiktok") ? ' rel="noopener"' : "";
      return '<li><a href="' + links[i[0]] + '"' + ext + ">" + icons[i[0]] + i[1] + "</a></li>";
    }).join("");
    footer.innerHTML =
      '<div class="wrap">' +
        '<p class="f-name">Sahara Bites</p>' +
        "<p>Authentic Dubai chocolate · Torrance, CA</p>" +
        '<ul class="f-links">' + items + "</ul>" +
        '<p class="f-note">Text only, please — no calls.</p>' +
        '<p class="f-small">' + SITE.email + "</p>" +
        '<p class="f-small">&copy; ' + new Date().getFullYear() + ' Sahara Bites · <a href="' + pageUrl(new URL("card/", ROOT).href) + '">Digital card</a></p>' +
      "</div>";
  }

  /* ---- Fill any  data-link="sms|email|instagram|tiktok"  and  data-text="..."  ---- */
  document.querySelectorAll("[data-link]").forEach(function (el) {
    var href = links[el.getAttribute("data-link")];
    if (!href) { el.closest("[data-hide-empty]") ? el.closest("[data-hide-empty]").remove() : el.remove(); return; }
    el.href = href;
  });
  document.querySelectorAll("[data-icon]").forEach(function (el) {
    el.innerHTML = icons[el.getAttribute("data-icon")] || "";
  });
  document.querySelectorAll("[data-text]").forEach(function (el) {
    el.textContent = texts[el.getAttribute("data-text")] || "";
  });

  /* ---- Buy Now buttons:  data-buy="pistachio-55" data-item="Pistachio Small 55g ($5)" ---- */
  document.querySelectorAll("[data-buy]").forEach(function (el) {
    var link = SITE.stripe[el.getAttribute("data-buy")];
    if (link) {
      el.href = link;
      el.innerHTML = "Buy now";
    } else {
      el.href = smsWithText("Hi Sahara Bites! I'd like to order: " + el.getAttribute("data-item") + ". ");
      el.innerHTML = icons.sms + "Text to order";
    }
  });
})();
