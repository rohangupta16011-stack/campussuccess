import "server-only";
import { GOOGLE_SHEETS_ENDPOINT, Lead, LeadStatus } from "@/lib/sheets";

// Server-side access to the Apps Script feeds. Requires LEADS_SHEET_TOKEN.

type Result<T> = { data: T; error?: string };

function config() {
  return {
    base: process.env.LEADS_SHEET_URL || GOOGLE_SHEETS_ENDPOINT,
    token: process.env.LEADS_SHEET_TOKEN || "",
  };
}

const NOT_DEPLOYED =
  "The Google Sheet script did not return data. Make sure the updated Apps Script is deployed as a new version of the existing deployment.";

function explain(err?: string) {
  if (err === "unauthorized")
    return "The Google Sheet rejected the token. Check LEADS_SHEET_TOKEN matches ADMIN_TOKEN in the Apps Script.";
  return err || "Unknown error from the Google Sheet script.";
}

async function getJson<T>(params: Record<string, string>): Promise<{ json?: T & { success?: boolean; error?: string }; error?: string }> {
  const { base, token } = config();
  if (!token) return { error: "LEADS_SHEET_TOKEN is not set in the site's environment variables." };
  const qs = new URLSearchParams({ ...params, token });
  try {
    const res = await fetch(`${base}?${qs}`, { cache: "no-store", redirect: "follow" });
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      if (!json.success) return { error: explain(json.error) };
      return { json };
    } catch {
      return { error: NOT_DEPLOYED };
    }
  } catch (err) {
    return { error: `Could not reach the Google Sheet script: ${String(err)}` };
  }
}

export async function fetchLeads(): Promise<Result<Lead[]>> {
  const { json, error } = await getJson<{ leads: Lead[] }>({ view: "leads" });
  if (error || !json) return { data: [], error };
  const leads = (json.leads || [])
    .map((l) => ({ ...l, status: (l.status || "New") as LeadStatus }))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return { data: leads };
}

/** [date yyyy-MM-dd (IST), source, device, stepBits] */
export type SessionRow = [string, string, string, number];

export async function fetchFunnelSessions(days: number): Promise<Result<SessionRow[]>> {
  const { json, error } = await getJson<{ sessions: SessionRow[] }>({ view: "funnel", days: String(days) });
  if (error || !json) return { data: [], error };
  return { data: json.sessions || [] };
}

export async function updateLeadStatus(id: string, status: LeadStatus, notes: string): Promise<{ error?: string }> {
  const { base, token } = config();
  if (!token) return { error: "LEADS_SHEET_TOKEN is not set." };
  try {
    const res = await fetch(base, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ type: "update_lead", token, id, status, notes }),
      cache: "no-store",
      redirect: "follow",
    });
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      return json.success ? {} : { error: explain(json.error) };
    } catch {
      return { error: NOT_DEPLOYED };
    }
  } catch (err) {
    return { error: String(err) };
  }
}
