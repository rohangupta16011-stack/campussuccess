# Leads dashboard setup (one-time, ~10 minutes)

This sets up three things:

| What | Where | Shows |
| --- | --- | --- |
| Sheet dashboard | A **Dashboard** tab in the contact-form Google Sheet | Totals, leads by interest, leads per week, latest 10 |
| Admin page | `https://www.campussuccess.in/admin` (password protected) | Every lead, with search, interest filters, email and WhatsApp links |
| Visitor tracking | Vercel → project → **Analytics** | Page views, visitors, referrers, countries |

Do the steps in order. **Step 1 must be finished before the site changes go live**, or `/admin` shows an error until it is.

---

## Step 1: Update the Apps Script (Google Sheet)

1. Open the **Campus Success — Contact Form** Google Sheet → **Extensions → Apps Script**.
2. Select all the code in `Code.gs` and replace it with the contents of [`Code.gs`](Code.gs) from this folder. Save (Cmd+S).
3. In the function dropdown at the top, choose **`setupAdminToken`** → **Run**. Approve the permissions if asked.
   Open **Execution log** and copy the long token it prints. You need it in Step 2.
4. Choose **`setupDashboard`** → **Run**. A **Dashboard** tab appears in the Sheet.
5. Redeploy **the existing deployment** so the website's form URL stays the same:
   **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**.
   ⚠️ Do **not** use "New deployment". That creates a new URL, and the contact form would stop saving leads.

Check: open the web-app URL in a browser. It should still say *"Campus Success endpoint live"*.

## Step 2: Add environment variables in Vercel

Go to Vercel → the Campus Success project → **Settings → Environment Variables**. Add these for **Production** (and Preview, if you want `/admin` on preview links):

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A strong password you choose |
| `ADMIN_USER` | *(optional)* login name, default `admin` |
| `LEADS_SHEET_TOKEN` | The token from Step 1.3 |

## Step 3: Turn on Vercel Analytics

Vercel → the project → **Analytics** tab → **Enable** (Web Analytics; free on the Hobby plan).

## Step 4: Deploy the site

Merge the `admin-dashboard` branch into `main` (or redeploy after merging). Then:

- Visit `https://www.campussuccess.in/admin` and sign in with `admin` / your password.
- Submit a test lead on the contact form. It should appear in the Sheet, the Dashboard tab, and `/admin`.
- Visitor numbers start showing in Vercel Analytics within a few minutes.

---

### If something goes wrong

- **`/admin` says "Admin is not configured"**: `ADMIN_PASSWORD` is missing in Vercel, or the site wasn't redeployed after you added it.
- **`/admin` says "did not return leads"**: the Apps Script wasn't redeployed as a *new version of the existing deployment* (Step 1.5).
- **`/admin` says "rejected the token"**: `LEADS_SHEET_TOKEN` in Vercel doesn't match. Run `setupAdminToken` again to print the current token.
- **Token leaked?** Run `rotateAdminToken`, put the new token in Vercel, and redeploy the site.
- **Dashboard tab looks wrong** after you renamed or reordered tabs: keep the leads tab first (or name it `Leads`), then run `setupDashboard` again.
