# Session notes (to copy into MEMORY.md in mnfadawi/claude-memory once access works)

## 2026-12-21: Phone ElectriK customer app

**Done**
- Repo: app project saved in mnfadawi/hi on branch `claude/phone-electrik-app` (public repo, own branch; the website main branch is untouched). Moe and claude-memory are blocked until the Claude GitHub App has access.
- Brand: matches phoneelectrik.com.
  - Colors: #F26522 and #111111. Fonts: built-in system font. Name: "Phone ElectriK".
  - Banner: IMG_0311. Icon: orange PE on black.
- Preview approved, with 3 fixes applied:
  - Paid email shows $0.00.
  - The "phone is with us" line now refers to email only.
  - The example last 4 digits are now 1234.
- Server built: no outside packages, runs on Cloudflare Workers free plan.
  - Read-only RepairDesk client: GET only, key never logged.
  - Fake RepairDesk with sample data.
  - Quick Status, email-code sign-in, My Account.
  - Notifier: ready, re-ready, 2-day reminder during open hours, daily summary to info@.
  - Web Push.
  - 26 tests pass.
- Real app (app/) wired to the server.
  - Tested end to end in a browser with fake data.
  - Push subscribe needs a real phone once the app is live.

**Decisions**
- $0 plan: website + installable app + push + email only.
- Texts (Twilio) and app stores come later.
- No automatic texts in V1.
- Staff keep calling and texting from the shop phone.
- Reminder: 2 days after Ready, open hours only.
- Re-ready sends again.
- Daily summary goes to info@phoneelectrik.com.

**Waiting on owner**
- GitHub access to Moe and claude-memory.
- Make Moe private.
- Test Customer in RepairDesk, plus dad's OK, before Step 1. Then the RepairDesk host allow-card and the API key through the secure form.
- Cloudflare account (owner will handle later).
- Text consent in the check-in terms.
- Where info@ email is hosted. The domain is at GoDaddy.
- Confirm "phone number + last name" lookup without a ticket number (built, OFF).
- Confirm "sync everything" still keeps staff notes hidden.
