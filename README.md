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

## 1. Business info used on the site

Gathered from the earlier Sahara Bites flyer, menu and Fun Fair slideshow work:

- Instagram: **@premiumdubaichocolate**
- Text only: **(424) 362-9312**
- Menu: Pistachio 55g $5 / 100g $8 / 120g $10 / 200g $12; Biscoff/Lotus, Dark, Mango 200g $12. Each size has a 2-for deal ($9 / $15 / $18 / $20).
- Payments: Cash, Card (Square), Apple Pay, Google Pay, Zelle, Cash App. Account names are left off on purpose.

To change a price, edit `index.html` under `MENU`. To add an event, edit it under `EVENTS`.

**Email:** the Email button on `/card` is turned off because there is no business email yet. To turn it on, open `card/index.html`, replace `hello@example.com`, and delete the `<!--` and `-->` lines around the button.

## 2. Photos (`images/` folder)

| File | Where it shows |
|---|---|
| `logo.png` | Crest cropped from the box: header, card page, browser tab |
| `hero.jpg` | Top of the home page |
| `pistachio.jpg` | Pistachio menu card |
| `biscoff.jpg`, `dark.jpg`, `mango.jpg` | **Not added yet.** Until they are, the menu shows a colored box. Use a 4:3 photo, like 1200x900. |
| `about.jpg` | About section |
| `share.jpg` | Preview picture when the link is shared (1200x630) |

Keep each photo under about 300 KB. https://squoosh.app shrinks photos for free.

## 3. When you buy a custom domain

Replace `https://mnfadawi.github.io/sahara-bites/` with `https://saharabites.com/` (or whatever your domain is) everywhere. In `404.html`, change `/sahara-bites/` to `/`.
