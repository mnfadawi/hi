# Sahara Bites — saharabites.com

The Dubai chocolate website for Sahara Bites (Torrance, CA). It's plain HTML, CSS and one small JavaScript file: no frameworks and no build step. It's hosted free on GitHub Pages.

## What's where

| File / folder | What it is |
|---|---|
| `site.js` | **The settings file.** Phone, email, Instagram, TikTok, the hamburger menu list and the Stripe links. |
| `index.html` | Home page, all about the Dubai chocolate |
| `menu/` | Flavors, sizes and prices |
| `order/` | Buy Now buttons (Stripe) and ordering by text |
| `contact/` | Text, email and social links |
| `coming-soon/` | Example page. Copy it to make new pages. |
| `card/` | Digital business card. The NFC keychain points to `saharabites.com/card` |
| `sahara-bites.vcf` | The "Save Contact" file on the card page |
| `styles.css` | Colors and styles. Colors are at the top. |
| `images/` | Logo and product photos |
| `sitemap.xml`, `robots.txt` | Help Google find the pages |

## Change your phone, email, Instagram or TikTok
Open `site.js` and edit the lines at the top. The footer, contact page and card page all update automatically. The TikTok button stays hidden until `tiktok:` has a handle.
(Also update `sahara-bites.vcf` so "Save Contact" has the same info.)

## Add a new page (like Chamoy, Food or Clothes)
1. Copy the `coming-soon` folder and rename the copy, like `chamoy`.
2. Open `chamoy/index.html`. Change the `<title>`, the `description`, the two `saharabites.com/coming-soon/` addresses, and the words on the page.
3. In `site.js`, add one line to `pages`: `{ title: "Chamoy", href: "chamoy/" },`
4. In `sitemap.xml`, add: `<url><loc>https://saharabites.com/chamoy/</loc></url>`

## Stripe Buy Now buttons
Each button on the Order page has a name, like `pistachio-55`. Paste its Stripe Payment Link next to that name in the `stripe:` list in `site.js`. A button with no link automatically becomes "Text to order," so nothing is ever broken.

## Prices, events, photos
- **Prices:** `menu/index.html` and `order/index.html`. Change a price in both places, and in Stripe too.
- **Events:** the "Upcoming events" section of `index.html`.
- **Photos:** put them in `images/` with these names. Until they're added, a colored box shows instead.
  - `biscoff.jpg`, `dark.jpg`, `mango.jpg`, `chamoy.jpg`: 4:3 shape, like 1200x900
  - Already added: `logo.png`, `hero.jpg`, `pistachio.jpg`, `about.jpg`, `share.jpg`
  - Keep each photo under about 300 KB. https://squoosh.app shrinks photos for free.
