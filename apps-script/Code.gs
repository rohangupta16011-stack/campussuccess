/**
 * Campus Success — Google Apps Script for the contact-form Sheet.
 *
 * Replaces the script from SETUP-GOOGLE-SHEETS.md. It does three things:
 *   1. doPost        — appends each website contact-form submission (unchanged behaviour).
 *   2. doGet         — with ?token=<ADMIN_TOKEN>, returns all leads as JSON for /admin on the site.
 *                      Without a valid token it only says the endpoint is live.
 *   3. setupDashboard — builds a "Dashboard" tab with live totals, breakdowns and charts.
 *
 * One-time setup: see apps-script/README.md.
 */

var LEADS_SHEET_NAME = "Leads";       // used if a tab with this name exists
var DASHBOARD_SHEET_NAME = "Dashboard";
var HEADERS = ["Timestamp", "Name", "Email", "Phone", "Company", "Interest", "Message", "Page"];

/** The tab that holds form submissions: "Leads" if present, otherwise the first tab. */
function getLeadsSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(LEADS_SHEET_NAME) || ss.getSheets()[0];
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------------------------------------------------------------------------
// 1. Website form submissions
// ---------------------------------------------------------------------------
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    getLeadsSheet_().appendRow([
      new Date(),
      data.name || "",
      data.email || "",
      data.phone || "",
      data.company || "",
      data.interest || "",
      data.message || "",
      data.page || ""
    ]);
    return json_({ success: true });
  } catch (err) {
    return json_({ success: false, error: String(err) });
  }
}

// ---------------------------------------------------------------------------
// 2. Leads feed for the website's /admin page
// ---------------------------------------------------------------------------
function doGet(e) {
  var expected = PropertiesService.getScriptProperties().getProperty("ADMIN_TOKEN");
  var given = e && e.parameter ? e.parameter.token : "";

  if (!given) {
    return ContentService.createTextOutput("Campus Success endpoint live");
  }
  if (!expected || given !== expected) {
    return json_({ success: false, error: "unauthorized" });
  }

  var sheet = getLeadsSheet_();
  var lastRow = sheet.getLastRow();
  var leads = [];
  if (lastRow >= 2) {
    var rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r[0] && !r[1] && !r[2]) continue; // skip blank rows
      leads.push({
        timestamp: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
        name: String(r[1]),
        email: String(r[2]),
        phone: String(r[3]),
        company: String(r[4]),
        interest: String(r[5]),
        message: String(r[6]),
        page: String(r[7])
      });
    }
  }
  return json_({ success: true, leads: leads });
}

/** Run once from the editor. Creates the secret the website uses to read leads, and logs it. */
function setupAdminToken() {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty("ADMIN_TOKEN");
  if (!token) {
    token = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, "");
    props.setProperty("ADMIN_TOKEN", token);
  }
  Logger.log("ADMIN_TOKEN (paste into Vercel as LEADS_SHEET_TOKEN): " + token);
}

/** Run if the token ever leaks. Then update LEADS_SHEET_TOKEN in Vercel and redeploy the site. */
function rotateAdminToken() {
  PropertiesService.getScriptProperties().deleteProperty("ADMIN_TOKEN");
  setupAdminToken();
}

// ---------------------------------------------------------------------------
// 3. Dashboard tab inside the Sheet
// ---------------------------------------------------------------------------
/** Run once from the editor (safe to re-run: it rebuilds the Dashboard tab). */
function setupDashboard() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var leads = getLeadsSheet_();
  var L = "'" + leads.getName().replace(/'/g, "''") + "'!";

  var old = ss.getSheetByName(DASHBOARD_SHEET_NAME);
  if (old) ss.deleteSheet(old);
  // Insert at the end so the leads tab stays first (the form writes to it).
  var d = ss.insertSheet(DASHBOARD_SHEET_NAME, ss.getSheets().length);

  d.setHiddenGridlines(true);
  d.setColumnWidth(1, 190);
  d.setColumnWidths(2, 4, 170);
  d.setColumnWidth(6, 30);
  d.setColumnWidths(7, 2, 130);

  // Title
  d.getRange("A1").setValue("Campus Success — Leads Dashboard")
    .setFontSize(18).setFontWeight("bold").setFontColor("#0B1A2B");
  d.getRange("A2").setValue("Updates automatically as new form submissions arrive.")
    .setFontColor("#64748B").setFontStyle("italic");

  // KPIs
  var kpis = [
    ["Total leads", "=COUNTA(" + L + "A2:A)"],
    ["Last 7 days", "=COUNTIF(" + L + "A2:A,\">=\"&(TODAY()-7))"],
    ["Last 30 days", "=COUNTIF(" + L + "A2:A,\">=\"&(TODAY()-30))"],
    ["This month", "=COUNTIF(" + L + "A2:A,\">=\"&(EOMONTH(TODAY(),-1)+1))"]
  ];
  d.getRange("A4:B7").setValues(kpis);
  d.getRange("A4:A7").setFontWeight("bold").setFontColor("#475569");
  d.getRange("B4:B7").setFontSize(16).setFontWeight("bold").setFontColor("#0B1A2B")
    .setHorizontalAlignment("left");
  d.getRange("A4:B7").setBackground("#FBF4DC");

  // Leads by interest (codes mapped to readable labels)
  section_(d, "A10", "Leads by interest");
  var interestLabel =
    "IFS(" + L + "F2:F=\"corporate\",\"Corporate partnership\"," +
    L + "F2:F=\"institution\",\"Institutional partnership\"," +
    L + "F2:F=\"individual\",\"Courses / placement\"," +
    L + "F2:F=\"other\",\"Something else\"," +
    "TRUE,\"Not given\")";
  d.getRange("A11").setFormula(
    "=QUERY({ARRAYFORMULA(IF(" + L + "A2:A=\"\",," + interestLabel + "))," + L + "A2:A}," +
    "\"select Col1, count(Col2) where Col2 is not null group by Col1 order by count(Col2) desc " +
    "label Col1 'Interest', count(Col2) 'Leads'\",0)"
  );
  d.getRange("A11:B11").setFontWeight("bold");

  // Latest 10 leads
  section_(d, "A19", "Latest 10 leads");
  d.getRange("A20").setFormula(
    "=QUERY(" + L + "A2:F,\"select A, B, C, D, F where A is not null order by A desc limit 10 " +
    "label A 'When', B 'Name', C 'Email', D 'Phone', F 'Interest'\",0)"
  );
  d.getRange("A20:E20").setFontWeight("bold");
  d.getRange("A21:A30").setNumberFormat("dd mmm yyyy, hh:mm");

  // Leads per week (week starting Monday)
  section_(d, "G4", "Leads per week");
  d.getRange("G5").setFormula(
    "=QUERY({ARRAYFORMULA(IF(" + L + "A2:A=\"\",,INT(" + L + "A2:A)-WEEKDAY(" + L + "A2:A,3)))," + L + "A2:A}," +
    "\"select Col1, count(Col2) where Col1 is not null group by Col1 order by Col1 " +
    "label Col1 'Week of', count(Col2) 'Leads'\",0)"
  );
  d.getRange("G5:H5").setFontWeight("bold");
  d.getRange("G6:G200").setNumberFormat("dd mmm yyyy");

  SpreadsheetApp.flush();

  // Charts
  d.insertChart(d.newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(d.getRange("A11:B16"))
    .setNumHeaders(1)
    .setOption("title", "Leads by interest")
    .setOption("pieHole", 0.45)
    .setOption("colors", ["#0B1A2B", "#E5B83A", "#8B2E1F", "#64748B", "#CBD5E1"])
    .setPosition(4, 10, 0, 0)
    .build());

  d.insertChart(d.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(d.getRange("G5:H200"))
    .setNumHeaders(1)
    .setOption("title", "Leads per week")
    .setOption("legend", { position: "none" })
    .setOption("colors", ["#E5B83A"])
    .setPosition(22, 10, 0, 0)
    .build());

  ss.setActiveSheet(d);
}

function section_(sheet, a1, text) {
  sheet.getRange(a1).setValue(text).setFontSize(12).setFontWeight("bold").setFontColor("#8B2E1F");
}
