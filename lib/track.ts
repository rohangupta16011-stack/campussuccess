// Lightweight funnel tracking. Each step is sent once per browser session to the
// Google Apps Script (logged in the Sheet's "Events" tab) and powers /admin.
import { GOOGLE_SHEETS_ENDPOINT } from "@/lib/sheets";

export type FunnelEvent =
  | "page_view"
  | "view_offerings"
  | "view_contact"
  | "form_start"
  | "lead_submit"
  | "whatsapp_click"
  | "email_click"
  | "phone_click"
  | "application_submit";

type Attribution = { source: string; medium: string; campaign: string; referrer: string };

const SID_KEY = "cs_sid";
const SENT_KEY = "cs_sent";
const ATTR_KEY = "cs_attr";

function canTrack(): boolean {
  if (typeof window === "undefined") return false;
  if ((navigator as Navigator & { webdriver?: boolean }).webdriver) return false;
  // Only the live site: skips localhost and Vercel preview links.
  const host = window.location.hostname;
  if (host !== "campussuccess.in" && !host.endsWith(".campussuccess.in")) return false;
  if (window.location.pathname.startsWith("/admin")) return false;
  return true;
}

function safeSession(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function getSessionId(): string {
  const s = safeSession();
  let id = s?.getItem(SID_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    s?.setItem(SID_KEY, id);
  }
  return id;
}

const REFERRER_SOURCES: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)linkedin\.com$|(^|\.)lnkd\.in$/, "LinkedIn"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, "Facebook"],
  [/(^|\.)whatsapp\.com$|(^|\.)wa\.me$/, "WhatsApp"],
  [/(^|\.)t\.co$|(^|\.)twitter\.com$|(^|\.)x\.com$/, "X / Twitter"],
  [/(^|\.)youtube\.com$/, "YouTube"],
  [/chatgpt\.com$|openai\.com$|perplexity\.ai$|claude\.ai$|gemini\.google\.com$/, "AI assistant"],
];

function computeAttribution(): Attribution {
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get("utm_source");
  const referrer = document.referrer || "";
  let refHost = "";
  try {
    refHost = referrer ? new URL(referrer).hostname.replace(/^www\./, "") : "";
  } catch {
    refHost = "";
  }
  const ownSite = refHost.endsWith("campussuccess.in");

  let source = "Direct";
  if (utmSource) {
    source = utmSource;
  } else if (refHost && !ownSite) {
    source = REFERRER_SOURCES.find(([re]) => re.test(refHost))?.[1] ?? refHost;
  }
  return {
    source,
    medium: params.get("utm_medium") || (refHost && !ownSite ? "referral" : ""),
    campaign: params.get("utm_campaign") || "",
    referrer: ownSite ? "" : referrer.slice(0, 300),
  };
}

/** Attribution is fixed at the first page of the session. */
export function getAttribution(): Attribution {
  const s = safeSession();
  const saved = s?.getItem(ATTR_KEY);
  if (saved) {
    try {
      return JSON.parse(saved) as Attribution;
    } catch {
      /* recompute */
    }
  }
  const attr = computeAttribution();
  s?.setItem(ATTR_KEY, JSON.stringify(attr));
  return attr;
}

function device(): string {
  return window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
}

export function track(event: FunnelEvent) {
  if (!canTrack()) return;
  const s = safeSession();
  let sent: string[] = [];
  try {
    sent = JSON.parse(s?.getItem(SENT_KEY) || "[]");
  } catch {
    sent = [];
  }
  if (sent.includes(event)) return; // each step once per session
  sent.push(event);
  s?.setItem(SENT_KEY, JSON.stringify(sent));

  const attr = getAttribution();
  const body = JSON.stringify({
    type: "event",
    event,
    sessionId: getSessionId(),
    path: window.location.pathname,
    device: device(),
    ...attr,
  });

  try {
    // text/plain keeps it a "simple" request: no CORS preflight against Apps Script.
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    if (navigator.sendBeacon && navigator.sendBeacon(GOOGLE_SHEETS_ENDPOINT, blob)) return;
  } catch {
    /* fall back to fetch */
  }
  fetch(GOOGLE_SHEETS_ENDPOINT, {
    method: "POST",
    mode: "no-cors",
    keepalive: true,
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body,
  }).catch(() => {});
}
