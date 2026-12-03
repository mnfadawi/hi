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

## Links page (for NFC chip & QR code)

- https://sahara-bites.saharabites.workers.dev/links : the page people get when they tap the keychain or scan the QR code. Purpose: in seconds they know who we are, what we sell, prices, how to order, and can save us, share us and order.
- Layout (same style as the Phone ElectriK links page, but Sahara Bites info only): header with best deal → Text Us (text only, no calls) · Order Now · Save Our Contact → "Tap / Swipe / Scroll" tip → 5 short cards (Why Sahara Bites, Our Flavors, Sizes & Prices, How to Order, Find Us at Events) with "Next: …" labels → Google review, Share → business card, Instagram / Cash App / Email tiles, website → "Before you go" (Save Contact · Share · Order Now) → QR code.
- Business card: https://sahara-bites.saharabites.workers.dev/card (no address; text only; Cash App; Save to My Contacts).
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

## Payments (added Dec 3, 2026)

- Links page has a **How to Pay** section (`/links/#pay`): Pay with Square (the website checkout, which lists the order automatically), Pay with Cash App ($HamoushiLushi), Pay with Zelle (Mohamad Fadawi, (424) 362-9312; tap copies the number).
- Note box: people paying by Cash App or Zelle must write flavor, size, how many and price plus shipping ($6 for 1–3 items, $10 for 4+) in the payment note, then text their name and address. Example: "2 Pistachio 200g, $20 + $6 shipping = $26".
- Business card has a Zelle row and the same note; contact file and home page FAQ mention Square, Cash App and Zelle. The owner asked for Zelle to be shown publicly.

## Order & Pay rules (Dec 3, 2026, owner's rules: required, no exceptions)

- **Website / Square:** first name, last name, phone and email are REQUIRED (website cart and links page). The secure checkout (`functions/api/checkout.js` + `shop/customer.mjs`) also refuses orders without them. Details go to Square as the payment note, order metadata and pre-filled checkout fields. Square asks for the shipping address. No text needed.
- If Square refuses a pre-filled phone or email (it rejects fake-looking ones like 555 numbers or example.com), checkout retries without pre-filling; details are still on the order.
- **Cash App / Zelle (links page `#pay`):** pick chocolate → details (required) → choose Cash App or Zelle → Shipping: "Ship it to me" (full address required) or "No shipping: buying at your event" (no shipping fee) → **Step A: text the order (required)**; the text is written for them (items, total, method, name, phone, email, address) → only then does Step B appear: the note to write ("Sahara Bites order - Name - items") plus Pay with Cash App (opens cash.app/$HamoushiLushi/<total>) or the Zelle steps. Changing anything hides Step B until they text again.
- All other Cash App links (tile on links page, business card) go to `/links/#pay` so nobody skips the text.
- Limits (told the owner): Cash App and Zelle themselves can't force a note; Zelle has no web link (it's inside bank apps; Zelle app closed 2025).
