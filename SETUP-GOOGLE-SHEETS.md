# Wire the contact form to Google Sheets

> **Already set up?** To add the leads dashboard, `/admin` page and visitor tracking, follow [apps-script/README.md](apps-script/README.md). Its `Code.gs` replaces the script below.

The contact form posts to a Google Apps Script Web App, which appends each submission as a row in a Google Sheet you own. No third-party service, no API key, no monthly fee.

**Total time: ~5 minutes, one-time.**

---

## Step 1 — Create the Google Sheet

1. Go to https://sheets.google.com and create a new blank sheet.
2. Rename it to something like **"Campus Success — Contact Form"**.
3. In **row 1**, paste these column headers (one per cell, in this exact order):

   | A | B | C | D | E | F | G | H |
   |---|---|---|---|---|---|---|---|
   | Timestamp | Name | Email | Phone | Company | Interest | Message | Page |

   *Company* is only filled in when the visitor selects **Corporate Partnership** as their interest — it stays blank for everyone else.

4. Optional: bold row 1 and freeze it (View → Freeze → 1 row).

---

## Step 2 — Add the Apps Script

1. In the sheet, click **Extensions → Apps Script**. A new tab opens.
2. Delete whatever boilerplate is there and **paste this code in full**:

   ```javascript
   function doPost(e) {
     try {
       const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
       const data = JSON.parse(e.postData.contents);
       sheet.appendRow([
         new Date(),
         data.name || "",
         data.email || "",
         data.phone || "",
         data.company || "",
         data.interest || "",
         data.message || "",
         data.page || ""
       ]);
       return ContentService
         .createTextOutput(JSON.stringify({ success: true }))
         .setMimeType(ContentService.MimeType.JSON);
     } catch (err) {
       return ContentService
         .createTextOutput(JSON.stringify({ success: false, error: String(err) }))
         .setMimeType(ContentService.MimeType.JSON);
     }
   }

   // Lets you test the endpoint in a browser — should show "Campus Success endpoint live".
   function doGet() {
     return ContentService.createTextOutput("Campus Success endpoint live");
   }
   ```

3. Click the **save icon** (or Cmd+S) and give the project a name when prompted, e.g. "Campus Success Form Handler".

---

## Step 3 — Deploy as a Web App

1. Top right of the Apps Script editor, click **Deploy → New deployment**.
2. Click the gear icon next to "Select type" → choose **Web app**.
3. Fill it in:
   - **Description**: "Campus Success contact form"
   - **Execute as**: **Me** (your Google account)
   - **Who has access**: **Anyone**  ← important; without this the site can't POST to it
4. Click **Deploy**.
5. Google asks for permissions → **Authorize access** → pick your account → on the "Google hasn't verified this app" screen click **Advanced → Go to ... (unsafe)** → **Allow**. (It's safe — it's your own script.)
6. Copy the **Web app URL**. It looks like:
   `https://script.google.com/macros/s/AKfycb...abc/exec`

---

## Step 4 — Paste the URL into the site

1. Open [lib/sheets.ts](lib/sheets.ts).
2. Near the top, find:

   ```ts
   export const GOOGLE_SHEETS_ENDPOINT = "YOUR_GOOGLE_APPS_SCRIPT_URL";
   ```

3. Replace `YOUR_GOOGLE_APPS_SCRIPT_URL` with the Web app URL you copied.
4. Save the file. The dev server will hot-reload.

---

## Step 5 — Test it

1. Open http://localhost:3000, scroll to the contact form, fill it in, submit.
2. You should see the green "Thank you" confirmation.
3. Open your Google Sheet → a new row should appear within 1–2 seconds.

If you see an error in the form, double-check:
- The Web app's "Who has access" is set to **Anyone** (not "Only me" or "Anyone with Google account").
- The URL ends with `/exec` (not `/dev`).
- You pasted the URL exactly, no trailing spaces.

---

## If you ever change the Apps Script code

You must **re-deploy** (Deploy → Manage deployments → pencil icon → Version: New version → Deploy). Editing the code alone does not affect the live endpoint.
