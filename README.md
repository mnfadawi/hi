# Sahara Bites — saharabites.com

The Sahara Bites online shop (Torrance, CA). Each product line is its own collection page; Dubai chocolate is the first. It's plain HTML, CSS and one small JavaScript file: no frameworks and no build step. It's hosted free on GitHub Pages.

## What's where

| File / folder | What it is |
|---|---|
| `site.js` | **The settings file.** Phone, email, Instagram, TikTok, the hamburger menu list and the checkout links. |
| `index.html` | Home page: the shop, with all collections |
| `dubai-chocolate/` | Dubai chocolate collection: flavors, prices, Buy now buttons, deals |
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
3. For each new Buy now button, use a new `data-buy` name and add it with its checkout link to the `checkout:` list in `site.js`.
4. In `site.js`, add one line to `pages`: `{ title: "Clothes", href: "clothes/" },`
5. Add a card for it in the Collections section of `index.html`, and add its address to `sitemap.xml`.

## Buy now buttons (Square or Stripe)
Each Buy now button has a name, like `pistachio-55`. Paste its Square or Stripe payment link next to that name in the `checkout:` list in `site.js`. A button with no link shows "Online checkout is almost ready, text us to order" instead, so nothing is ever broken.

## Prices, events, photos
- **Prices:** in the collection page (like `dubai-chocolate/index.html`), and in Stripe too.
- **Events:** post them on Instagram; the site points people there.
- **Photos:** put them in `images/` with these names. Until they're added, a colored box shows instead.
  - `biscoff.jpg`, `dark.jpg`, `mango.jpg`, `chamoy.jpg`: 4:3 shape, like 1200x900
  - Already added: `logo.png`, `hero.jpg`, `pistachio.jpg`, `about.jpg`, `share.jpg`
  - Keep each photo under about 300 KB. https://squoosh.app shrinks photos for free.
