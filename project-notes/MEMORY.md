# Project memory: Sahara Bites & Phone ElectriK links pages

Everything decided in the Claude Code session (Nov 25 – Dec 3, 2026). Read this first before changing either site.

## Rules from the owner (always follow)

1. **Never mix the two businesses.** Phone ElectriK and Sahara Bites are separate: separate sites, separate files, separate GitHub places. When asked to do something "for both", do it to each one separately, with each one's own information. If something doesn't fit one business, leave it out there.
2. **The links pages are for NFC chips (keychains) and QR codes.** Someone taps or scans, and within seconds they must know who we are, what we do or sell, why choose us, how to contact us, and they can save us, share us and order/visit. Less talking for the owner, the page does the work.
3. **Short and readable.** About 40 words per card, bubbles instead of long lists, clear "swipe / scroll / tap" cues, a call to action (Save Contact, Share, Order / Directions). No one should feel left out ("Don't see it? Text us").
4. **Professional, not "AI-looking".** It must look presentable and real, so no one makes fun of it.
5. **Accurate and tested.** Every link must work, every fact must be right, open/closed must be correct. Test on small iPhone, iPhone, iPad and laptop before saying it's done.
6. **Do everything through the tools.** The owner doesn't want to do steps on GitHub or elsewhere. Publish and merge, then confirm it's live.
7. **Explain in simple English.** The owner is not technical.
8. **Never invent facts** (prices, ratings, products, numbers). Ask if unknown.

## Sahara Bites (Dubai chocolate)

- **Business:** family-owned. Chocolate made at the family's (uncle's) factory in Dubai; the owner and his dad sell it in Torrance & the South Bay. Not the brand owner, so never say "official site".
- **No address, no storefront, no pickup.** Order online anytime; shipping available (customer pays). Local delivery is NOT promised ("depends, text us").
- **Contact:** text only, no calls: 424-362-9312. Email: info.dubaichoco@gmail.com. Instagram: @premiumdubaichocolate. Cash App: $HamoushiLushi (owner asked for it to be public). No TikTok (owner doesn't use it).
- **Menu (October 2026, confirmed):** Pistachio 55g $5 / 100g $8 / 120g $10 / 200g $12. Biscoff/Lotus 200g $12 (best seller). Dark 200g $12. Mango 200g $12. 2-for deals: $9 / $15 / $18 / $20 (same size; large bars can mix flavors). Always say 200g for Dark (not 180g). No baked chocolate on the site.
- **Flavors:** Pistachio = milk chocolate + kunafa + pistachio cream. Dark = the pistachio bar in dark chocolate. Mango = white chocolate with mango filling. Biscoff/Lotus = white chocolate with Lotus cream and graham cracker.
- **Shipping:** $6 for 1–3 items, $10 for 4+. Shown in the cart, not in the top banner.
- **All sales final** (food); refund only if a paid item is sold out.
- **Events:** past ICH Fun Fair, Islamic Center of Hawthorne, Oct 2, 2026. No longer at Karak House (don't mention it). At events: cash, card, Zelle, Cash App. Free samples at events.
- **Website:** https://sahara-bites.saharabites.workers.dev (Cloudflare Workers, free). Pages: home (with menu & events slideshow), /dubai-chocolate (shop), /what-is-dubai-chocolate, /chamoy (coming soon), /contact, /cart, /thank-you, /card, **/links**.
- **Payments:** shopping cart → Square checkout (card, Apple Pay, Google Pay, Cash App Pay). Square payouts go to the owner's Cash App. Prices & deals live in `shop/catalog.mjs`; the checkout code re-checks prices.
- **Google:** Business Profile verified (service area, no address). Search Console verified with a file; sitemap submitted. Bing/Yahoo/DuckDuckGo notified via IndexNow.
- **NFC keychain link:** https://sahara-bites.saharabites.workers.dev/links

## Phone ElectriK links page (phoneelectrik.com/links)

- Lives in the `mnfadawi/hi` repo, file `links.html`, deployed by GitHub Pages from `main`. Business card: `card.html`.
- **Store:** 3025 Artesia Blvd STE 101, Torrance, CA 90504. Mon–Sat 9AM–8PM, Sun 10AM–6PM (open/closed line uses Pacific time and was tested at every changeover). Phone (call or text) (323) 348-6756. Email info@phoneelectrik.com.
- **Top buttons:** Call Us, Get Directions, Text Us for a Free Quote, Save Our Contact.
- **6 cards:** Why Choose Us · What We Fix · Devices We Fix · Warranty & Quotes · What We Sell · Hours & Contact.
- **What We Sell:** accessories (phone cases, screen protectors, chargers & bricks, cables, power banks, Bluetooth speakers, headphones & earbuds, iPad cases, AirPod cases, car chargers & mounts) + refurbished iPhone, Samsung, iPad, MacBook, Apple Watch, Motorola, Nokia. "We sell much more than what's listed here. Text, call or stop by." Also buys devices.
- **Warranty:** 90 days on parts we replace; 30 days on special-order parts; keep receipt; physical/liquid damage not covered.
- **NFC keychain link:** https://phoneelectrik.com/links

## Both links pages share the same layout (but each with its own info)

Header → main buttons (incl. one-tap Save Our Contact) → "Tap / Swipe / Scroll" tip → swipe cards with "Next: …" labels, pulsing arrow and a first-time peek → Support Us (Google review, Share) → Save & Follow (business card, social tiles, website) → "Before you go" (Save Contact · Share · Directions or Order Now) → QR code → footer. A floating "Scroll down for more ↓" shows until the visitor scrolls.

## Owner's phone setup (Dec 3, 2026)

- Both links pages are saved as **Home Screen apps** (Safari → Share → Add to Home Screen). The QR code is at the bottom of each page ("Let a Friend Scan This").
- Both QR code images (`Phone-ElectriK-QR.png`, `Sahara-Bites-QR.png`, in this folder) are saved in a **photo album** on the owner's phone as a backup.
- **NFC keychains ordered from AliExpress.** When they arrive, write one link per chip with the NFC Tools app (Write → Add a record → URL), test, label, optionally lock:
  - Phone ElectriK: https://phoneelectrik.com/links
  - Sahara Bites: https://sahara-bites.saharabites.workers.dev/links
- If a link ever changes (e.g. buying saharabites.com), the chips and QR codes must be redone.
- Summary of all other chats/projects: see `ALL-PROJECTS.md`.

## Where things are saved

- **Sahara Bites website source + these notes + chat history:** GitHub `mnfadawi/hi`, branch `claude/sahara-bites-website-uxgyt4` (its own history, never merged into Phone ElectriK's `main`).
- **Phone ElectriK site:** GitHub `mnfadawi/hi`, branch `main`.
- **Sahara Bites deploy:** `npx wrangler deploy` from the Sahara Bites folder (Cloudflare account of info.dubaichoco@gmail.com). The Square key is stored as a Cloudflare secret, never in files.

## Open items / owner to-dos

- Keys were pasted in chat earlier. Optional cleanup (owner declined, Claude's tools can't do it): delete the unused Cloudflare token starting with "cfat_"; make a new Square access token and update it in Cloudflare.
- Optional: buy saharabites.com later (the NFC chip would need rewriting if the link changes).
- Optional: Google review link for Sahara Bites (from Business Profile → "Ask for reviews").
- The private repo `mnfadawi/claude-memory` was never reachable from this session; these notes are the memory instead.
