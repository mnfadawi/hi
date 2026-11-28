# Sahara Bites — saharabites.com

The Sahara Bites online shop (Torrance, CA). Each product line is its own collection page; Dubai chocolate is the first. It's plain HTML, CSS and one small JavaScript file: no frameworks and no build step. It's hosted free on Cloudflare Pages, which also runs the secure Square checkout.

## What's where

| File / folder | What it is |
|---|---|
| `site.js` | **The settings file.** Phone, email, Instagram, TikTok, the menu list, and the switch that turns on online checkout. |
| `shop/catalog.mjs` | **Every product, price and deal.** The cart and the checkout both use it. |
| `shop/cart.mjs` | The shopping cart (Add to cart, cart page, checkout button) |
| `functions/api/checkout.js` | Secure checkout: re-checks prices and creates the itemized Square order |
| `cart/`, `thank-you/` | The cart page, and the page customers see after paying |
| `index.html` | Home page: the shop, with all collections |
| `dubai-chocolate/` | Dubai chocolate collection: flavors, prices, Add to cart buttons, deals |
| `chamoy/` | Coming-soon page (copy it for any product line that isn't ready) |
| `contact/` | Text, email and social links |
| `card/` | Digital business card. The NFC keychain points to `saharabites.com/card` |
| `sahara-bites.vcf` | The "Save Contact" file on the card page |
| `styles.css` | Colors and styles. Colors are at the top. |
| `images/` | Logo and product photos |
| `sitemap.xml`, `robots.txt` | Help Google find the pages |

## Change your phone, email, Instagram or TikTok
Open `site.js` and edit the lines at the top. The footer, contact page and card page all update automatically. The TikTok button stays hidden until `tiktok:` has a handle.
(Also update `sahara-bites.vcf` so "Save Contact" has the same info.)

## Add a new collection (like Chamoy, Food or Clothes)
1. Copy the `dubai-chocolate` folder for a full shop page, or the `chamoy` folder for a coming-soon page. Rename the copy, like `clothes`.
2. In the copy, change the `<title>`, the `description`, the two `saharabites.com/...` addresses, the words and the products.
3. Add each new product to `shop/catalog.mjs` and give its button `data-add="that-id"`.
4. In `site.js`, add one line to `pages`: `{ title: "Clothes", href: "clothes/" },`
5. Add a card for it in the Collections section of `index.html`, and add its address to `sitemap.xml`.

## How ordering works
1. Customers tap **Add to cart**. The cart works out the total and applies deals automatically (any 2 of the same size get the 2-for price).
2. **Checkout securely** sends only product ids and quantities to `functions/api/checkout.js`. That code looks up the real prices, applies the deals again, and asks Square for a checkout page listing every item, quantity and discount.
3. The customer pays on Square (any card, Apple Pay, Google Pay, Cash App Pay) and enters a shipping address. The shipping fee from `shop/catalog.mjs` is added.
4. The order and payment are saved in your Square account; Square pays out to your bank (or Cash App account/routing number).
5. The customer lands on the thank-you page and the cart empties.

## Going live (one time)
1. **Square:** sign in at squareup.com. Link your payout account under Settings → Bank accounts. At developer.squareup.com create an application, open **Production**, and copy the **Access token** and your **Location ID**.
2. **Cloudflare:** create a free account at dash.cloudflare.com → Workers & Pages → Create → Pages → upload this folder (or connect the GitHub repo).
3. In the Pages project → Settings → Variables and Secrets, add:
   - `SQUARE_ACCESS_TOKEN` (as a **secret**), `SQUARE_LOCATION_ID`, `SQUARE_ENV` = `production`,
   - `SITE_URL` = `https://sahara-bites.saharabites.workers.dev`.
4. In `site.js`, set `checkoutLive: true` and upload again.
5. Connect the domain: Pages project → Custom domains → add `saharabites.com`, then follow the DNS steps Cloudflare shows for GoDaddy.
6. **Test with real money:** buy a $5 bar with your own card, check the order and payment show up in Square, then refund it in Square.

## Products and prices
Edit `shop/catalog.mjs`. Prices are in cents (`1200` = $12). Each product has an `id`; its Add to cart button uses `data-add="that-id"`. Deals are in the `deals` list. Shipping amounts are in the `shipping` list ($10 for 1–3 items, $15 for 4+).

## Prices, events, photos
- **Prices:** change them in `shop/catalog.mjs` and in the words on the collection page.
- **Events:** post them on Instagram; the site points people there.
- **Photos:** put them in `images/` with these names. Until they're added, a colored box shows instead.
  - `biscoff.jpg`, `dark.jpg`, `mango.jpg`, `chamoy.jpg`: 4:3 shape, like 1200x900
  - Already added: `logo.png`, `hero-tall.jpg`, `pistachio-table.jpg`, `pistachio.jpg`, `about.jpg`, `share.jpg`
  - Keep each photo under about 300 KB. https://squoosh.app shrinks photos for free.
