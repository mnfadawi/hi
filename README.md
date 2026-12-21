# Phone ElectriK — Customer App

The customer website and app for **Phone ElectriK**, 3025 Artesia Blvd STE 101, Torrance, CA 90504.

Customers can:
- **Check My Repair**: enter a ticket number plus last name (or the last 4 digits of their phone) to see their repair status. No sign-in needed.
- **My Account**: sign in with a one-time code sent by email to see current repairs, past repairs and purchases, receipts, warranty dates, their check-in answers and the terms they signed. View only.
- **Get notified** by email and push notification when their device is ready.
- **Call, text or get directions** to the shop.

## How it works (simple version)

```
 Customer's phone/computer          Our small server               RepairDesk
 ┌──────────────────────┐      ┌───────────────────────┐      ┌──────────────┐
 │  Website / app (PWA) │ ───▶ │  Checks who is asking │ ───▶ │  READ ONLY   │
 │  app/                │ ◀─── │  Shows only safe info │ ◀─── │  (never      │
 └──────────────────────┘      │  server/              │      │   changes)   │
                               └───────────────────────┘      └──────────────┘
```

- **One codebase** serves both the website and the installable app. Store apps (App Store and Google Play) can be added later from the same code.
- **RepairDesk is the only place staff work.** This app only reads from RepairDesk. It never creates, edits or deletes anything there.
- **The API key never goes to GitHub or to customers' phones.** It lives in `.env` on a computer (ignored by git) or as a Cloudflare secret on the server.

## Folders

| Folder | What's in it |
|---|---|
| `app/` | The website and installable app that customers see |
| `server/` | The small server between the app and RepairDesk |
| `docs/` | The plan and the decisions we made |

## Budget

Version 1 runs on **$0**: free hosting plans, a free email service and free web push. Automatic text messages and the app stores come later, only if the owner decides to pay for them. See `docs/PLAN.md`.
