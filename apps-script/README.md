# Admin dashboard setup (one-time, ~10 minutes)

This sets up:

| What | Where | Shows |
| --- | --- | --- |
| **Funnel** | `https://www.campussuccess.in/admin` | Visits → looked at Services/Courses → reached the form → started it → enquiry → Contacted → Qualified → Converted. Also sources, mobile vs desktop, visits per day |
| **Leads** | `https://www.campussuccess.in/admin/leads` | Every enquiry, with search, filters, email/WhatsApp links, and a **Status + Notes** you update as you follow up |
| Sheet dashboard | **Dashboard** tab in the Google Sheet | Totals, interest breakdown, pipeline counts, leads per week |
| Vercel Analytics | Vercel → project → **Analytics** | Page views, referrers, countries (a second opinion on traffic) |

The website funnel events are stored in a new **Events** tab in the same Google Sheet. No new accounts.

Do the steps in order. **Step 1 must be finished before the site changes go live**, or `/admin` shows an error until it is.

---

## Step 1: Update the Apps Script (Google Sheet)

1. Open the **Campus Success — Contact Form** Google Sheet → **Extensions → Apps Script**.
2. Select all the code in `Code.gs` and replace it with [`Code.gs`](Code.gs) from this folder. Save (Cmd+S).
3. In the function dropdown at the top, choose **`setup`** → **Run**. Approve the permissions if asked.
   This adds Status / Notes / Lead ID columns to the leads tab (existing leads become **New**), creates the **Events** and **Dashboard** tabs, and prints a token.
4. Open **Execution log** and copy the long token after `ADMIN_TOKEN`. You need it in Step 2.
5. Redeploy **the existing deployment** so the website's URL stays the same:
   **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**.
   ⚠️ Do **not** use "New deployment". That creates a new URL, and the contact form would stop saving leads.

Check: open the web-app URL in a browser. It should still say *"Campus Success endpoint live"*.

## Step 2: Add environment variables in Vercel

Vercel → the Campus Success project → **Settings → Environment Variables** (Production, plus Preview if you want `/admin` on preview links):

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A strong password you choose |
| `ADMIN_USER` | *(optional)* login name, default `admin` |
| `LEADS_SHEET_TOKEN` | The token from Step 1.4 |

## Step 3: Turn on Vercel Analytics

Vercel → the project → **Analytics** tab → **Enable** (Web Analytics; free on Hobby).

## Step 4: Deploy the site

Merge the `admin-dashboard` branch into `main`. Then:

- Visit `https://www.campussuccess.in/admin` and sign in with `admin` / your password.
- Open the site in a private window, scroll to the form and submit a test enquiry. Within a minute you'll see a visit, the funnel steps and the enquiry in `/admin`. Mark the test lead **Lost** afterwards.

---

## Using it

- **Follow-up:** in **Leads**, change the status as you go: *New → Contacted → Qualified → Converted* (or *Lost*). Notes are saved too. You can also edit the Status column directly in the Sheet.
- **Track campaigns:** add `?utm_source=` to links you share, for example
  `https://www.campussuccess.in/?utm_source=linkedin-post&utm_campaign=ai-pm-batch`.
  That name then appears as its own row under "Where visitors come from".
- Only visits on campussuccess.in are counted (not localhost or Vercel preview links), and never `/admin` or automated browsers.

### If something goes wrong

- **"Admin is not configured"**: `ADMIN_PASSWORD` is missing in Vercel, or the site wasn't redeployed after adding it.
- **"did not return data"**: the Apps Script wasn't redeployed as a *new version of the existing deployment* (Step 1.5).
- **"rejected the token"**: `LEADS_SHEET_TOKEN` doesn't match. Run `setupAdminToken` to print the current one.
- **A lead says "has no ID yet"**: run `setup` again (it's safe to re-run).
- **Token leaked?** Run `rotateAdminToken`, put the new token in Vercel, and redeploy.
- **Events tab getting very large** (100k+ rows, after many months): copy old rows to another sheet and delete them. The funnel only reads the last 7/30/90 days.
