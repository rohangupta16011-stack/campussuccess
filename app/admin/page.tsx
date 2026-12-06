import type { Metadata } from "next";
import Link from "next/link";
import { GOOGLE_SHEETS_ENDPOINT, INTEREST_LABELS, Lead, interestLabel } from "@/lib/sheets";

// Protected by middleware.ts (HTTP Basic Auth). Always rendered fresh.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leads",
  robots: { index: false, follow: false },
};

type LoadResult = { leads: Lead[]; error?: string };

async function loadLeads(): Promise<LoadResult> {
  const token = process.env.LEADS_SHEET_TOKEN;
  if (!token) {
    return { leads: [], error: "LEADS_SHEET_TOKEN is not set in the site's environment variables." };
  }
  const base = process.env.LEADS_SHEET_URL || GOOGLE_SHEETS_ENDPOINT;
  try {
    const res = await fetch(`${base}?token=${encodeURIComponent(token)}`, {
      cache: "no-store",
      redirect: "follow",
    });
    const text = await res.text();
    let data: { success?: boolean; leads?: Lead[]; error?: string };
    try {
      data = JSON.parse(text);
    } catch {
      return {
        leads: [],
        error:
          "The Google Sheet script did not return leads. Make sure the updated Apps Script is deployed as a new version of the existing deployment.",
      };
    }
    if (!data.success) {
      return {
        leads: [],
        error:
          data.error === "unauthorized"
            ? "The Google Sheet rejected the token. Check LEADS_SHEET_TOKEN matches ADMIN_TOKEN in the Apps Script."
            : data.error || "Unknown error from the Google Sheet script.",
      };
    }
    const leads = (data.leads || []).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    return { leads };
  } catch (err) {
    return { leads: [], error: `Could not reach the Google Sheet script: ${String(err)}` };
  }
}

const DAY = 24 * 60 * 60 * 1000;

function fmtDate(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function whatsappLink(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 10) digits = "91" + digits;
  return digits.length >= 11 ? `https://wa.me/${digits}` : null;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: { interest?: string; q?: string };
}) {
  const { leads, error } = await loadLeads();
  const now = Date.now();

  const total = leads.length;
  const last7 = leads.filter((l) => now - new Date(l.timestamp).getTime() <= 7 * DAY).length;
  const last30 = leads.filter((l) => now - new Date(l.timestamp).getTime() <= 30 * DAY).length;

  const byInterest = new Map<string, number>();
  for (const l of leads) byInterest.set(l.interest || "", (byInterest.get(l.interest || "") || 0) + 1);
  const interestCodes = [
    ...Object.keys(INTEREST_LABELS).filter((k) => byInterest.has(k)),
    ...Array.from(byInterest.keys()).filter((k) => !(k in INTEREST_LABELS)),
  ];

  const activeInterest = searchParams.interest ?? "";
  const q = (searchParams.q ?? "").trim().toLowerCase();
  const filtered = leads.filter((l) => {
    if (activeInterest && l.interest !== activeInterest) return false;
    if (!q) return true;
    return [l.name, l.email, l.phone, l.company, l.message].some((v) => v.toLowerCase().includes(q));
  });

  const filterHref = (interest: string) => {
    const p = new URLSearchParams();
    if (interest) p.set("interest", interest);
    if (q) p.set("q", q);
    const s = p.toString();
    return s ? `/admin?${s}` : "/admin";
  };

  return (
    <main className="min-h-screen bg-ink-50 py-10">
      <div className="container max-w-6xl">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-maroon-500">
              Campus Success · Admin
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-ink-900">Leads</h1>
          </div>
          <p className="text-sm text-ink-400">From the website contact form · newest first</p>
        </header>

        {error && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {error}
          </div>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat label="Total leads" value={total} />
          <Stat label="Last 7 days" value={last7} />
          <Stat label="Last 30 days" value={last30} />
        </section>

        <section className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <nav className="flex flex-wrap gap-2">
            <Chip href={filterHref("")} active={!activeInterest} label="All" count={total} />
            {interestCodes.map((code) => (
              <Chip
                key={code || "none"}
                href={filterHref(code)}
                active={activeInterest === code && searchParams.interest !== undefined}
                label={interestLabel(code)}
                count={byInterest.get(code) || 0}
              />
            ))}
          </nav>
          <form action="/admin" className="flex gap-2">
            {activeInterest && <input type="hidden" name="interest" value={activeInterest} />}
            <input
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Search name, email, message…"
              className="w-64 rounded-xl border border-ink-100 bg-white px-4 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-mustard-500 focus:outline-none focus:ring-2 focus:ring-mustard-500/30"
            />
            <button className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800">
              Search
            </button>
          </form>
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
          {filtered.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-ink-400">
              {total === 0 ? "No leads yet." : "No leads match this filter."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-ink-50 text-xs uppercase tracking-[0.1em] text-ink-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">When</th>
                    <th className="px-4 py-3 font-semibold">Contact</th>
                    <th className="px-4 py-3 font-semibold">Interest</th>
                    <th className="px-4 py-3 font-semibold">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filtered.map((l, i) => {
                    const wa = l.phone ? whatsappLink(l.phone) : null;
                    return (
                      <tr key={`${l.timestamp}-${i}`} className="align-top">
                        <td className="whitespace-nowrap px-4 py-4 text-ink-500">{fmtDate(l.timestamp)}</td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-ink-900">{l.name || "—"}</p>
                          {l.company && <p className="text-ink-500">{l.company}</p>}
                          {l.email && (
                            <a href={`mailto:${l.email}`} className="block text-ink-700 underline-offset-2 hover:underline">
                              {l.email}
                            </a>
                          )}
                          {l.phone && (
                            <p className="mt-0.5 flex gap-3 text-ink-700">
                              <a href={`tel:${l.phone}`} className="hover:underline">
                                {l.phone}
                              </a>
                              {wa && (
                                <a href={wa} target="_blank" rel="noreferrer noopener" className="font-semibold text-emerald-700 hover:underline">
                                  WhatsApp
                                </a>
                              )}
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="rounded-full bg-mustard-50 px-2.5 py-1 text-xs font-semibold text-mustard-700">
                            {interestLabel(l.interest)}
                          </span>
                        </td>
                        <td className="max-w-md px-4 py-4 text-ink-700">
                          <p className="whitespace-pre-wrap break-words">{l.message}</p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-6 text-xs text-ink-400">
          Showing {filtered.length} of {total}.{" "}
          <Link href="/" className="underline-offset-2 hover:underline">
            Back to site
          </Link>
        </p>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-ink-900">{value}</p>
    </div>
  );
}

function Chip({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
        active
          ? "border-ink-900 bg-ink-900 text-white"
          : "border-ink-100 bg-white text-ink-700 hover:border-ink-200"
      }`}
    >
      {label} <span className={active ? "text-mustard-400" : "text-ink-400"}>{count}</span>
    </Link>
  );
}
