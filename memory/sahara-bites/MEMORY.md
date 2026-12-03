# Sahara Bites: memory

Own folder: only Sahara Bites. See `../HOW-TO-WORK-WITH-ME.md` for general rules.

## Business & facts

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

## Links page (for NFC chip & QR code), simplified Dec 3, 2026

- https://sahara-bites.saharabites.workers.dev/links : the page people get when they tap the keychain or scan the QR code.
- Owner said the old page was too much and confusing, so it was rebuilt short and calm after research (one main action, only a few choices, most important buttons first, fewer form fields):
  1. **Order & Pay Online** (main gold button) → website shop → cart (first/last name, phone, email required) → Square (address + payment).
  2. **Text Us to Order** (text only, no calls)
  3. **Save Our Contact**
  - "Our chocolate": flavors + 4 price lines + shipping line.
  - "Other ways to pay" (closed box): Cash App / Zelle in 3 steps: text your order → we text back your total (shipping only if shipped) → pay with your name and order in the note (required). Tapping Cash App first asks "Did you text us your order?". Zelle shown as (424) 362-9312, Mohamad Fadawi (Zelle has no web link).
  - Instagram, Share, Review, Website icons; QR; footer with Instagram, email, card.
- Old long page (swipe cards, order picker, address form) is in git history if ever needed.
- Business card: https://sahara-bites.saharabites.workers.dev/card ; its Cash App/Zelle lines open `/links/#pay` (the box opens by itself).
- QR code image: `Sahara-Bites-QR.png` (this folder).

## Owner's phone setup

- Links page saved as a Home Screen app; QR code saved in a photo album.
- NFC keychain (ordered from AliExpress): write https://sahara-bites.saharabites.workers.dev/links with the NFC Tools app (Write → Add a record → URL), test, label, optionally lock.

## Where things are

- Website source: this GitHub branch (`claude/sahara-bites-website-uxgyt4`), top-level folders. Deployed to Cloudflare with `npx wrangler deploy`. Square key is a Cloudflare secret (never in files).
- Optional cleanup the owner declined: delete the unused Cloudflare token starting with "cfat_"; make a new Square token and update it in Cloudflare.

## Earlier Sahara Bites work (other chats)

| When | Work |
|---|---|
| Nov–Dec 2026 | This website, shop, links page, card, SEO, Google profile |
| Oct 2026 | ICH Fun Fair iPad slideshow (5 slides) + "Missed the event?" flyer |
| Sep 2026 | Fun Fair flyer, Instagram post & stories, printed menu (7 items) |
| Sep 2026 | Karak House Coffee pop-up flyer (Lomita, Sep 11–13); no longer sold there |
| Sep–Oct 2026 | Table signs & booth setup |
| Jul–Sep 2026 | Dubai luxury chocolate flyer; "How to Pay" table sign |

## Payments & required info (Dec 3, 2026)

- Website/Square: first name, last name, phone, email REQUIRED (cart form + the secure checkout refuses orders without them; `shop/customer.mjs`). Saved on the Square order (payment note + metadata). If Square refuses a pre-filled phone/email, checkout retries without pre-filling.
- Cash App ($HamoushiLushi) / Zelle ((424) 362-9312, Mohamad Fadawi): customer must text the order first; owner replies with the total (add shipping only if shipping); customer pays with name + order in the note. Cash App and Zelle can't technically force a note.
- At events: people pay at the table (cash, card, Zelle, Cash App).

## Owner's process for text / Cash App / Zelle orders (Dec 3, 2026)

- Customer texts the order (flavors, sizes, how many, name, and address if shipping) to 424-362-9312. Non-website orders must send the address by text to that number.
- Owner checks it and texts back the correct total. If the customer got shipping wrong (e.g. 4 items = $10, not $6) or paid too little, the owner asks for the difference. If the note or order is unclear, the owner texts to ask what they wanted and where to ship.
- The links page "Text Us" buttons start the text with "I'd like to order:", "My name:" and "Ship to (if shipping):".

## Cash App, Zelle and safety fixes (Dec 3, 2026)

- **Cash App now goes through Square's "Cash App Pay"** at checkout (tested: it appears on the real Square checkout, under Payment card). Square saves the order, name, phone, email and address automatically, so no note is needed and it can't be skipped. Links page "Pay with Cash App" → shop; card Cash App lines → shop. $HamoushiLushi is shown only for paying at events.
- **Zelle:** text order first (name as on their bank + address if shipping) → owner replies with total → customer sends with Zelle and writes the order in the memo. Zelle always shows the sender's real bank name, so payments can be matched.
- **Zelle button added (Dec 3, 2026):** "Pay with Zelle" opens Zelle's official QR-code page (enroll.zellepay.com/qr-codes?data=… with name MOHAMAD FADAWI, phone 4243629312). Customer picks their bank and is sent to it with the payment details (tested: Chase → chase.com/personal/zelle/receive with the data). Number and name also shown as text.
- **Old unused Cloudflare key (cfat_…, "bold-math-7a41") deleted Dec 3, 2026** (verified: Cloudflare says it's invalid now).
- Square key: only replaceable by the owner in the Square Developer Console (no API). It is not in GitHub or anywhere public.
- Found: Square business name is saved as "Sarah bites" (shows at the top of Square checkout). Fixing it was blocked pending the owner's OK.
- Test environment now allows checkout.square.site and cdn3.editmysite.com to check the real Square checkout page.
- **Full Square test (Dec 3, 2026):** links page → Order & Pay Online → shop → cart (name, phone, email required) → Square checkout loads fully (no blank page): 4 bars = $50 ($8 deal discount + $10 shipping), contact pre-filled, shipping address required (Pay button stays off without it), Payment card + Cash App Pay + Bank (ACH) shown. Apple/Google Pay appear only on phones set up for them.
- Earlier "white page" in testing was only this workspace blocking Square's files; real customers were never affected.
- Backup lines (Dec 3, 2026): under Pay with Cash App: "Button not working? Open Cash App and send to $HamoushiLushi. Please text us your order first." Under Pay with Zelle: "Button not working? In your bank app, open Zelle and send to (424) 362-9312 (Mohamad Fadawi)." Card's Cash App line also says "Or send to $HamoushiLushi".
- **Restored (Dec 3, 2026), owner liked them:** the 5 swipe cards (Why Sahara Bites + Our Story, Our Flavors with descriptions + chamoy note, Sizes & Prices, How to Order, Find Us at Events with free samples + ICH Fun Fair), the "Tap any button · Swipe · Scroll" tip, Review Us on Google and Share With a Friend buttons, Digital Business Card, Instagram and Email tiles, Visit Our Website, the "Before you go" box (Save Contact · Share · Order Now) and "Let a friend scan this" QR. Only the long order form stays removed. Order on the page now: 3 main buttons → swipe cards → Cash App → Zelle → Support us → Save & follow → Before you go → QR.
- Rule learned: when simplifying, don't remove content the owner liked; ask or keep it lower on the page.
