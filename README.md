# Sahara Bites website

Handmade Dubai chocolate, Torrance, CA. Plain HTML and CSS: no frameworks and no build step.

| File | What it is |
|---|---|
| `index.html` | Main page: Home, Menu, Events, About, Contact/Order |
| `card/index.html` | Digital business card at `/card`. Point the NFC keychain here. |
| `sahara-bites.vcf` | The "Save Contact" file |
| `styles.css` | All colors and styles. Colors are at the top. |
| `images/` | Put your logo and product photos here |
| `sitemap.xml`, `robots.txt` | Help Google find the pages |
| `404.html` | Shown when someone visits a page that doesn't exist |

## 1. Replace the placeholders (find & replace in every file)

| Find | Replace with |
|---|---|
| `+15555555555` | Your business phone, like `+13105551234` |
| `hello@example.com` | Your business email |
| `YOURHANDLE` | Your Instagram handle, without the @ |
| `$00` | Each product's price (in `index.html`) |
| `Date` / `TBA` | Event month (like `Dec`) and day (like `14`) |

Product names and descriptions are in `index.html` under `MENU`. Copy an `<article>` block to add a product, or delete one to remove it.

## 2. Photos (put them in `images/` with these exact names)

| File name | Where it shows | Best shape |
|---|---|---|
| `logo.png` | Header, business card, browser tab | Square, 512×512 |
| `hero.jpg` | Top of the home page | Square, 1200×1200 |
| `classic-bar.jpg`, `dark-bar.jpg`, `bites-box.jpg` | Menu cards | 4:3, like 1200×900 |
| `about.jpg` | About section | 4:3 |
| `share.jpg` | Preview picture when the link is shared in a text | 1200×630 |

Keep each photo under about 300 KB so the site loads fast on phones. Squoosh (https://squoosh.app) shrinks photos for free. Until you add a photo, the page shows a labeled placeholder box in its spot.

## 3. When you buy a custom domain

Replace `https://mnfadawi.github.io/sahara-bites/` with `https://saharabites.com/` (or whatever your domain is) everywhere. In `404.html`, change `/sahara-bites/` to `/`.
