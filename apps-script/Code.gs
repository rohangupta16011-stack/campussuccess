/**
 * Campus Success — Google Apps Script for the contact-form Sheet.
 *
 * Replaces the script from SETUP-GOOGLE-SHEETS.md. It:
 *   - doPost: saves contact-form leads (as before), logs website funnel events to an
 *             "Events" tab, and updates a lead's pipeline status from /admin (token required).
 *   - doGet:  with ?token=<ADMIN_TOKEN>, returns leads (view=leads) or funnel sessions
 *             (view=funnel&days=30) as JSON for /admin. Without a token it only says it's live.
 *   - doPost also saves job applications (type=application) to an "Applications" tab and the
 *             résumé to a private Google Drive folder.
 *   - setup:  one-time setup (token, new columns, Events/Applications tabs, résumé folder,
 *             Dashboard tab). Safe to re-run.
 *
 * Setup steps: apps-script/README.md.
 */

var LEADS_SHEET_NAME = "Leads";        // used if a tab with this name exists, else the first tab
var EVENTS_SHEET_NAME = "Events";
var DASHBOARD_SHEET_NAME = "Dashboard";
var APPLICATIONS_SHEET_NAME = "Applications";
var RESUME_FOLDER_NAME = "Campus Success - Applicant Resumes";
var MAX_RESUME_BYTES = 5 * 1024 * 1024;
var RESUME_TYPES = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx"
};

var APPLICATION_HEADERS = ["Timestamp", "Name", "Email", "Phone", "City", "Current status", "Experience (years)",
  "Current company", "Current role", "Highest qualification", "Position / roles interested in", "Functional area",
  "Preferred locations", "Notice period", "Current CTC (LPA)", "Expected CTC (LPA)", "LinkedIn", "Resume",
  "About / message", "Status", "Notes", "Source", "Session ID", "Application ID"];
var TZ = "Asia/Kolkata";

// Leads tab columns (1-based). A–H are the original form columns.
var LEAD_HEADERS = ["Timestamp", "Name", "Email", "Phone", "Company", "Interest", "Message", "Page",
                    "Status", "Notes", "Status updated", "Lead ID", "Session ID", "Source"];
var COL = { status: 9, notes: 10, statusUpdated: 11, id: 12, session: 13, source: 14 };

var EVENT_HEADERS = ["Timestamp", "Session ID", "Event", "Path", "Source", "Medium", "Campaign", "Referrer", "Device"];

var STATUSES = ["New", "Contacted", "Qualified", "Converted", "Lost"];

// Funnel steps, stored as bits per session.
var EVENT_BITS = {
  page_view: 1,       // visited
  view_offerings: 2,  // scrolled to Services or Courses
  view_contact: 4,    // contact form came into view
  form_start: 8,      // clicked into the form
  lead_submit: 16,    // submitted the form
  whatsapp_click: 32,
  email_click: 64,
  phone_click: 128,
  application_submit: 256 // submitted the job application form
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function getLeadsSheet_() {
  return ss_().getSheetByName(LEADS_SHEET_NAME) || ss_().getSheets()[0];
}

function getEventsSheet_() {
  var sh = ss_().getSheetByName(EVENTS_SHEET_NAME);
  if (!sh) {
    sh = ss_().insertSheet(EVENTS_SHEET_NAME, ss_().getSheets().length);
    sh.getRange(1, 1, 1, EVENT_HEADERS.length).setValues([EVENT_HEADERS]).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function str_(v, max) { return String(v == null ? "" : v).slice(0, max || 500); }

function tokenOk_(given) {
  var expected = PropertiesService.getScriptProperties().getProperty("ADMIN_TOKEN");
  return !!expected && !!given && given === expected;
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { return fn(); } finally { lock.releaseLock(); }
}

// ---------------------------------------------------------------------------
// POST: leads, funnel events, lead status updates
// ---------------------------------------------------------------------------
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.type === "event") return json_(logEvent_(data));
    if (data.type === "update_lead") return json_(updateLead_(data));
    if (data.type === "application") return json_(saveApplication_(data));
    return json_(saveLead_(data));
  } catch (err) {
    return json_({ success: false, error: String(err) });
  }
}

function saveLead_(data) {
  var row = [
    new Date(),
    str_(data.name, 200),
    str_(data.email, 200),
    str_(data.phone, 50),
    str_(data.company, 200),
    str_(data.interest, 50),
    str_(data.message, 5000),
    str_(data.page, 500),
    "New",
    "",
    "",
    Utilities.getUuid(),
    str_(data.sessionId, 64),
    str_(data.source, 100)
  ];
  withLock_(function () { getLeadsSheet_().appendRow(row); });
  return { success: true };
}

// ---------------------------------------------------------------------------
// Job applications (website /apply page)
// ---------------------------------------------------------------------------
function getApplicationsSheet_() {
  var sh = ss_().getSheetByName(APPLICATIONS_SHEET_NAME);
  if (!sh) {
    sh = ss_().insertSheet(APPLICATIONS_SHEET_NAME, 1);
    sh.getRange(1, 1, 1, APPLICATION_HEADERS.length).setValues([APPLICATION_HEADERS]).setFontWeight("bold");
    sh.setFrozenRows(1);
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["New", "Shortlisted", "Shared with client", "Interviewing", "Placed", "Not a fit"], true)
      .setAllowInvalid(true).build();
    sh.getRange(2, APPLICATION_HEADERS.indexOf("Status") + 1, sh.getMaxRows() - 1, 1).setDataValidation(rule);
  }
  return sh;
}

function getResumeFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty("RESUME_FOLDER_ID");
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) { /* recreate below */ }
  }
  var folder = DriveApp.createFolder(RESUME_FOLDER_NAME);
  props.setProperty("RESUME_FOLDER_ID", folder.getId());
  return folder;
}

function saveResume_(resume, applicantName) {
  if (!resume || !resume.data) return "";
  var ext = RESUME_TYPES[resume.mimeType];
  if (!ext) throw new Error("Resume must be a PDF or Word file");
  var bytes = Utilities.base64Decode(resume.data);
  if (bytes.length > MAX_RESUME_BYTES) throw new Error("Resume is larger than 5 MB");
  var stamp = Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd HHmm");
  var safeName = str_(applicantName, 60).replace(/[^A-Za-z0-9 ._-]/g, "").trim() || "Applicant";
  var blob = Utilities.newBlob(bytes, resume.mimeType, stamp + " - " + safeName + "." + ext);
  return getResumeFolder_().createFile(blob).getUrl(); // stays private to the Drive owner
}

function saveApplication_(data) {
  if (!str_(data.name, 200) || !str_(data.email, 200) || !str_(data.phone, 50)) {
    return { success: false, error: "Name, email and phone are required" };
  }
  var resumeUrl = saveResume_(data.resume, data.name);
  var row = [
    new Date(),
    str_(data.name, 200),
    str_(data.email, 200),
    str_(data.phone, 50),
    str_(data.city, 100),
    str_(data.currentStatus, 60),
    str_(data.experience, 20),
    str_(data.currentCompany, 200),
    str_(data.currentRole, 200),
    str_(data.qualification, 200),
    str_(data.positions, 300),
    str_(data.functionalArea, 100),
    str_(data.preferredLocations, 200),
    str_(data.noticePeriod, 60),
    str_(data.currentCtc, 30),
    str_(data.expectedCtc, 30),
    str_(data.linkedin, 300),
    resumeUrl,
    str_(data.message, 5000),
    "New",
    "",
    str_(data.source, 100),
    str_(data.sessionId, 64),
    Utilities.getUuid()
  ];
  withLock_(function () { getApplicationsSheet_().appendRow(row); });
  return { success: true };
}

function logEvent_(data) {
  var name = str_(data.event, 40);
  if (!EVENT_BITS[name]) return { success: false, error: "unknown event" };
  var row = [
    new Date(),
    str_(data.sessionId, 64),
    name,
    str_(data.path, 200),
    str_(data.source, 100),
    str_(data.medium, 100),
    str_(data.campaign, 100),
    str_(data.referrer, 300),
    str_(data.device, 20)
  ];
  withLock_(function () { getEventsSheet_().appendRow(row); });
  return { success: true };
}

function updateLead_(data) {
  if (!tokenOk_(data.token)) return { success: false, error: "unauthorized" };
  var status = str_(data.status, 20);
  if (STATUSES.indexOf(status) === -1) return { success: false, error: "invalid status" };
  var id = str_(data.id, 64);
  if (!id) return { success: false, error: "missing id" };

  return withLock_(function () {
    var sh = getLeadsSheet_();
    var last = sh.getLastRow();
    if (last < 2) return { success: false, error: "lead not found" };
    var cell = sh.getRange(2, COL.id, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext();
    if (!cell) return { success: false, error: "lead not found" };
    var r = cell.getRow();
    sh.getRange(r, COL.status).setValue(status);
    sh.getRange(r, COL.notes).setValue(str_(data.notes, 5000));
    sh.getRange(r, COL.statusUpdated).setValue(new Date());
    return { success: true };
  });
}

// ---------------------------------------------------------------------------
// GET: data feeds for /admin
// ---------------------------------------------------------------------------
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!p.token) return ContentService.createTextOutput("Campus Success endpoint live");
  if (!tokenOk_(p.token)) return json_({ success: false, error: "unauthorized" });

  if (p.view === "funnel") {
    var days = Math.max(1, Math.min(365, parseInt(p.days, 10) || 30));
    return json_({ success: true, sessions: funnelSessions_(days) });
  }
  return json_({ success: true, leads: allLeads_() });
}

function allLeads_() {
  var sh = getLeadsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var rows = sh.getRange(2, 1, last - 1, LEAD_HEADERS.length).getValues();
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (!r[0] && !r[1] && !r[2]) continue;
    out.push({
      timestamp: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      name: String(r[1]),
      email: String(r[2]),
      phone: String(r[3]),
      company: String(r[4]),
      interest: String(r[5]),
      message: String(r[6]),
      page: String(r[7]),
      status: String(r[8] || "New"),
      notes: String(r[9]),
      statusUpdated: r[10] instanceof Date ? r[10].toISOString() : String(r[10] || ""),
      id: String(r[11]),
      sessionId: String(r[12]),
      source: String(r[13] || "")
    });
  }
  return out;
}

/** One entry per website session in the window: [date (IST, yyyy-MM-dd), source, device, stepBits]. */
function funnelSessions_(days) {
  var sh = ss_().getSheetByName(EVENTS_SHEET_NAME);
  if (!sh || sh.getLastRow() < 2) return [];
  var since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, EVENT_HEADERS.length).getValues();
  var bySession = {};
  var order = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var t = r[0];
    if (!(t instanceof Date) || t < since) continue;
    var sid = String(r[1]);
    if (!sid) continue;
    var s = bySession[sid];
    if (!s) {
      s = bySession[sid] = { t: t, src: "", dev: "", bits: 0 };
      order.push(sid);
    }
    if (t < s.t) s.t = t;
    if (!s.src && r[4]) s.src = String(r[4]);
    if (!s.dev && r[8]) s.dev = String(r[8]);
    s.bits |= EVENT_BITS[String(r[2])] || 0;
  }
  var out = [];
  for (var j = 0; j < order.length; j++) {
    var x = bySession[order[j]];
    out.push([Utilities.formatDate(x.t, TZ, "yyyy-MM-dd"), x.src || "Direct", x.dev || "unknown", x.bits]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// One-time setup (safe to re-run)
// ---------------------------------------------------------------------------
/** Run this once from the editor after pasting the script. */
function setup() {
  setupAdminToken();
  migrateLeadsSheet_();
  getEventsSheet_();
  getApplicationsSheet_();
  getResumeFolder_(); // also asks for Google Drive permission (résumé uploads)
  setupDashboard();
}

function setupAdminToken() {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty("ADMIN_TOKEN");
  if (!token) {
    token = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, "");
    props.setProperty("ADMIN_TOKEN", token);
  }
  Logger.log("ADMIN_TOKEN (paste into Vercel as LEADS_SHEET_TOKEN): " + token);
}

/** Run if the token ever leaks, then update LEADS_SHEET_TOKEN in Vercel and redeploy the site. */
function rotateAdminToken() {
  PropertiesService.getScriptProperties().deleteProperty("ADMIN_TOKEN");
  setupAdminToken();
}

/** Adds the Status / Notes / Lead ID / … columns and fills them in for existing leads. */
function migrateLeadsSheet_() {
  var sh = getLeadsSheet_();
  sh.getRange(1, 1, 1, LEAD_HEADERS.length).setValues([LEAD_HEADERS]).setFontWeight("bold");
  sh.setFrozenRows(1);

  var last = sh.getLastRow();
  if (last >= 2) {
    var n = last - 1;
    var statusR = sh.getRange(2, COL.status, n, 1);
    var idR = sh.getRange(2, COL.id, n, 1);
    var firstR = sh.getRange(2, 1, n, 1).getValues();
    var statuses = statusR.getValues();
    var ids = idR.getValues();
    for (var i = 0; i < n; i++) {
      if (!firstR[i][0]) continue;
      if (!statuses[i][0]) statuses[i][0] = "New";
      if (!ids[i][0]) ids[i][0] = Utilities.getUuid();
    }
    statusR.setValues(statuses);
    idR.setValues(ids);
  }

  // Dropdown for Status so it can also be edited directly in the Sheet.
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build();
  sh.getRange(2, COL.status, Math.max(sh.getMaxRows() - 1, 1), 1).setDataValidation(rule);
}

// ---------------------------------------------------------------------------
// Google Form version of the job application (run once from the editor)
// ---------------------------------------------------------------------------
/**
 * Creates a Google Form with the same questions as campussuccess.in/apply. Responses go to a new
 * tab in this spreadsheet. Logs the share link and the edit link. Running it again makes a new form.
 * Note: Apps Script can't add a "File upload" question; add one by hand in the form editor if wanted
 * (respondents then need to sign in to Google).
 */
function createApplicationGoogleForm() {
  var form = FormApp.create("Campus Success - Job Application");
  form.setTitle("Campus Success - Apply for Open Positions")
    .setDescription("Looking for your next role? Share your profile with Campus Success and we'll reach out when an " +
      "opening matches your experience. We hire across IT, Sales, HR, Operations, BPO and more, from freshers to leadership.")
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setLimitOneResponsePerUser(false)
    .setConfirmationMessage("Thank you, your application is in! If your profile matches a current opening, " +
      "our team will contact you on the phone number or email you shared.");

  var phoneCheck = FormApp.createTextValidation().setHelpText("Please enter a valid phone number (at least 10 digits)")
    .requireTextMatchesPattern("[0-9+() -]{10,}").build();
  var emailCheck = FormApp.createTextValidation().setHelpText("Please enter a valid email address")
    .requireTextIsEmail().build();
  var urlCheck = FormApp.createTextValidation().setHelpText("Please paste a full link starting with https://")
    .requireTextIsUrl().build();

  form.addSectionHeaderItem().setTitle("Your details");
  form.addTextItem().setTitle("Full name").setRequired(true);
  form.addTextItem().setTitle("Email").setRequired(true).setValidation(emailCheck);
  form.addTextItem().setTitle("Phone / WhatsApp").setRequired(true).setValidation(phoneCheck);
  form.addTextItem().setTitle("Current city").setRequired(true);

  form.addSectionHeaderItem().setTitle("Education & experience");
  form.addMultipleChoiceItem().setTitle("Current status").setRequired(true)
    .setChoiceValues(["Student", "Fresher (graduated, not yet working)", "Working professional", "Currently not working"]);
  form.addTextItem().setTitle("Highest qualification").setHelpText("e.g. B.Tech (CSE), MBA (HR)").setRequired(true);
  form.addListItem().setTitle("Total work experience")
    .setChoiceValues(["Fresher", "Less than 1 year", "1-3 years", "3-5 years", "5-8 years", "8-12 years", "12+ years"]);
  form.addTextItem().setTitle("Current / last company").setHelpText("Leave blank if you're a fresher");
  form.addTextItem().setTitle("Current / last job title").setHelpText("Leave blank if you're a fresher");
  form.addListItem().setTitle("Notice period").setChoiceValues(["Immediate", "15 days", "30 days", "60 days", "90 days"]);
  form.addTextItem().setTitle("Current CTC (Rs lakhs per year)").setHelpText("e.g. 4.5 - leave blank if not working");
  form.addTextItem().setTitle("Expected CTC (Rs lakhs per year)").setHelpText("e.g. 6");

  form.addSectionHeaderItem().setTitle("What you're looking for");
  form.addTextItem().setTitle("Position / roles you're interested in")
    .setHelpText("e.g. Sales Executive, HR Recruiter, Java Developer").setRequired(true);
  form.addListItem().setTitle("Functional area").setRequired(true).setChoiceValues(["IT / Software",
    "Sales & Business Development", "Marketing", "Human Resources", "Finance & Accounts", "Operations",
    "Customer Support / BPO", "Engineering / Manufacturing", "Design / Creative", "Other"]);
  form.addTextItem().setTitle("Preferred job locations").setHelpText("e.g. Noida, Delhi NCR, Remote");
  form.addTextItem().setTitle("LinkedIn profile").setValidation(urlCheck);

  form.addSectionHeaderItem().setTitle("Resume");
  form.addTextItem().setTitle("Resume link").setRequired(true).setValidation(urlCheck)
    .setHelpText("Upload your resume to Google Drive (or similar), set sharing to 'Anyone with the link', and paste " +
      "the link here. You can also email it to anikita@campussuccess.in.");
  form.addParagraphTextItem().setTitle("Anything else we should know?")
    .setHelpText("Key skills, certifications, the kind of role or company you're targeting");
  form.addCheckboxItem().setTitle("Consent").setRequired(true).setChoiceValues([
    "I agree that Campus Success may store my details, contact me about relevant openings, and share my profile " +
    "with hiring companies for those openings."]);

  makePublic_(form);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss_().getId());
  PropertiesService.getScriptProperties().setProperty("APPLICATION_FORM_ID", form.getId());

  var shortUrl = form.shortenFormUrl(form.getPublishedUrl());
  Logger.log("SHARE LINK (send this to candidates): " + shortUrl);
  Logger.log("EDIT LINK (for you): " + form.getEditUrl());
}

/** Workspace forms default to "only people in campussuccess.in"; candidates must not need to sign in. */
function makePublic_(form) {
  try { form.setRequireLogin(false); } catch (e) { Logger.log("Could not change sign-in setting: " + e); }
}

/** Run once if the Google Form asks candidates to sign in. */
function makeApplicationFormPublic() {
  var id = PropertiesService.getScriptProperties().getProperty("APPLICATION_FORM_ID");
  if (!id) throw new Error("Run createApplicationGoogleForm first");
  var form = FormApp.openById(id);
  makePublic_(form);
  Logger.log("Requires sign-in now: " + form.requiresLogin() + " | " + form.shortenFormUrl(form.getPublishedUrl()));
}

// ---------------------------------------------------------------------------
// Dashboard tab inside the Sheet
// ---------------------------------------------------------------------------
function setupDashboard() {
  var ss = ss_();
  var leads = getLeadsSheet_();
  var L = "'" + leads.getName().replace(/'/g, "''") + "'!";

  var old = ss.getSheetByName(DASHBOARD_SHEET_NAME);
  if (old) ss.deleteSheet(old);
  var d = ss.insertSheet(DASHBOARD_SHEET_NAME, ss.getSheets().length);

  d.setHiddenGridlines(true);
  d.setColumnWidth(1, 190);
  d.setColumnWidths(2, 4, 170);
  d.setColumnWidth(6, 30);
  d.setColumnWidths(7, 2, 130);

  d.getRange("A1").setValue("Campus Success — Leads Dashboard")
    .setFontSize(18).setFontWeight("bold").setFontColor("#0B1A2B");
  d.getRange("A2").setValue("Updates automatically. Full website funnel: campussuccess.in/admin")
    .setFontColor("#64748B").setFontStyle("italic");

  var kpis = [
    ["Total leads", "=COUNTA(" + L + "A2:A)"],
    ["Last 7 days", "=COUNTIF(" + L + "A2:A,\">=\"&(TODAY()-7))"],
    ["Last 30 days", "=COUNTIF(" + L + "A2:A,\">=\"&(TODAY()-30))"],
    ["Converted", "=COUNTIF(" + L + "I2:I,\"Converted\")"]
  ];
  d.getRange("A4:B7").setValues(kpis);
  d.getRange("A4:A7").setFontWeight("bold").setFontColor("#475569");
  d.getRange("B4:B7").setFontSize(16).setFontWeight("bold").setFontColor("#0B1A2B").setHorizontalAlignment("left");
  d.getRange("A4:B7").setBackground("#FBF4DC");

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

  section_(d, "D10", "Pipeline");
  d.getRange("D11:E11").setValues([["Status", "Leads"]]).setFontWeight("bold");
  var pipe = STATUSES.map(function (s) { return [s, "=COUNTIF(" + L + "I2:I,\"" + s + "\")"]; });
  d.getRange(12, 4, pipe.length, 2).setValues(pipe);

  section_(d, "A19", "Latest 10 leads");
  d.getRange("A20").setFormula(
    "=QUERY(" + L + "A2:I,\"select A, B, C, F, I where A is not null order by A desc limit 10 " +
    "label A 'When', B 'Name', C 'Email', F 'Interest', I 'Status'\",0)"
  );
  d.getRange("A20:E20").setFontWeight("bold");
  d.getRange("A21:A30").setNumberFormat("dd mmm yyyy, hh:mm");

  section_(d, "G4", "Leads per week");
  d.getRange("G5").setFormula(
    "=QUERY({ARRAYFORMULA(IF(" + L + "A2:A=\"\",,INT(" + L + "A2:A)-WEEKDAY(" + L + "A2:A,3)))," + L + "A2:A}," +
    "\"select Col1, count(Col2) where Col1 is not null group by Col1 order by Col1 " +
    "label Col1 'Week of', count(Col2) 'Leads'\",0)"
  );
  d.getRange("G5:H5").setFontWeight("bold");
  d.getRange("G6:G200").setNumberFormat("dd mmm yyyy");

  SpreadsheetApp.flush();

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
