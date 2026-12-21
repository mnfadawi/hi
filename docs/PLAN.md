# Plan — Version 1

_Last updated: 2026-12-21_

## Rules (never break these)

1. The app **only reads** from RepairDesk. The server's RepairDesk code only allows GET requests.
2. The RepairDesk API key is **never** in the app, in GitHub or in chat. It goes only in `.env` or a Cloudflare secret.
3. Customers only ever see **their own** information. Nobody can look up by name alone or phone alone.
4. **Staff notes are hidden.** Customers only see a fixed list of approved fields, so anything new RepairDesk adds stays hidden.
5. Customers **cannot** check in, edit or change anything.
6. Testing uses **only the "Test Customer"** ticket until the owner says otherwise.
7. **Spend $0.** Warn the owner before anything could cost money.
8. Automatic notifications **do not replace staff**. Staff can still call or text customers from the shop phone anytime.

## Brand (matches phoneelectrik.com)

- **Name:** Phone ElectriK
- **Colors:** orange `#F26522` (darker accent `#E05818`), dark `#111111`, white
- **Fonts:** the device's built-in font (`'Segoe UI', system-ui, -apple-system, sans-serif`)
- **Banner:** `app/assets/banner.png` (from `IMG_0311.png` in mnfadawi/hi)
- **App icon:** orange PE on black (`app/icons/`)
- **Phone / text:** (323) 348-6756 · **Email:** info@phoneelectrik.com
- **Address:** 3025 Artesia Blvd STE 101, Torrance, CA 90504
- **Hours:** Mon–Sat 9 AM–8 PM, Sun 10 AM–6 PM
- **Warranty:** 90 days on the replaced part only, receipt required

## Steps

| # | Step | Status |
|---|---|---|
| 0 | Project setup (this repo, `.gitignore`, plan) | Done (saved locally + backup; GitHub upload waiting) |
| 1 | Read-only RepairDesk test calls using the Test Customer only. Report which fields come back. | Waiting for owner OK |
| 2 | Clickable preview with fake data | Done, approved with 3 fixes (applied) |
| 3 | Server plus Quick Status check | Built and tested with fake data (26 tests pass) |
| 4 | My Account: sign in with a one-time email code | Built and tested with fake data |
| 5 | Automatic "Ready" notifications (email and push) | Logic built and tested with fake data; real email service not chosen yet |
| 6 | Installable app, store info, go live at app.phoneelectrik.com (GoDaddy walkthrough) | — |
| 7 | QR codes, "Get our app" button on the website, "Track your repair" message | — |
| Later | Twilio texts (paid), App Store and Google Play (paid) | Not in Version 1 |

## Open question: look up without a ticket number

The owner asked that customers be able to check without the ticket number.
Built as **Mode B**: the **full phone number + last name together** (never one alone).
It shows only open repairs (device, repair, status, paid or not), and the ticket number.
It is **OFF** (`PHONE_NAME_LOOKUP = "off"`) until the owner confirms.

## Quick Status (no sign-in)

- **Customer enters:** ticket number **plus** last name **or** last 4 digits of their phone.
- **Shows only:** device, repair, status, and **Paid** or **Not paid**. No amounts.
- **Safety:** wrong answers get the same message every time. Repeated guesses are slowed down and then blocked.

## My Account (sign-in)

- **Sign-in:** a one-time 6-digit code sent to the email on the customer's RepairDesk profile. No passwords.
  - Codes expire after 10 minutes and allow a limited number of tries.
  - Text-message codes are added later, together with Twilio.
- **Shows:**
  - Current repairs
  - History of repairs and purchases
  - Receipts with totals and balance due
  - Warranty dates (90 days)
  - Check-in answers
  - Signed terms with date and time
- Everything is view only.

## Notifications (Version 1: email + push)

**Trigger:** a ticket changes to **Ready - Paid** or **Ready - Not Paid**. The server checks RepairDesk about every minute.

**Sends:**
- An email to the customer's email
- A push notification to every device where that customer installed the app or allowed notifications

**Rules:**
- **No duplicates.** Switching between Ready - Paid and Ready - Not Paid does **not** send again.
- **Ready → In Progress → Ready** **does** send again.
- **Reminder:** one reminder 2 days after Ready, during open hours only. It's cancelled if the status changes (for example to Picked Up).
- **"Is this phone on the device?"** (a check-in field, waiting for RepairDesk to add it): if the answer is **Yes** and there's no backup number, the email and push say "We couldn't text you because your phone is with us."
- **Daily summary:** an email to info@phoneelectrik.com listing who was notified and when.

**Later, with Twilio (paid, not in Version 1):**
- Texts go to the main number and to the backup number ("Backup phone number" field, waiting for RepairDesk).
- Customer replies get an automatic reply, "Thanks! For questions, please call or text us at (323) 348-6756.", and are forwarded to info@phoneelectrik.com.
- Requires the A2P 10DLC registration (about $19.50 one-time, plus a monthly fee).

## Hosting ($0)

- **Plan:** Cloudflare free plan. Pages for the app, a Worker for the server, a Cron trigger for the every-minute check, and D1 or KV to remember what was sent.
- **Not active yet:** the owner is checking whether they have an account. Nothing is connected or changed until the owner says so.

## Waiting on the owner

- [ ] Make this repo private, and give the Claude GitHub App access to it
- [ ] Cloudflare account (check for an existing one or create a free one)
- [ ] Create the Test Customer and test ticket in RepairDesk
- [ ] RepairDesk to add the "Backup phone number" and "Is this phone on the device?" check-in fields
- [ ] RepairDesk to turn off its own status-change texts and emails
- [ ] Check whether the check-in terms mention texts (consent line is ready if needed)
- [ ] Where info@phoneelectrik.com is hosted (check the MX records in the email step)
- [ ] Legal business name and EIN (only needed later, for Twilio)
