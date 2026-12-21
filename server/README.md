# Server

The small server between the app and RepairDesk. It runs on Cloudflare Workers (free plan).

It will:
- **Read** tickets, customers and invoices from RepairDesk. GET requests only. It never changes anything in RepairDesk.
- **Check who is asking** (ticket number + last name or last 4 of phone, or a signed-in session) before returning anything.
- **Return only approved fields.** Staff notes are never sent to customers.
- **Check RepairDesk about every minute** for tickets that became Ready, then send email and push notifications.

**Secrets** (RepairDesk key, email key, push keys):
- On a computer: `server/.dev.vars`, which git ignores.
- On the live server: Cloudflare secrets.
- Never in code.

The code is added in Step 3, after the Step 1 test calls show what RepairDesk returns.
