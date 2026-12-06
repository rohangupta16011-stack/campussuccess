import Link from "next/link";
import { fetchLeads } from "@/lib/admin-data";
import { INTEREST_LABELS, LEAD_STATUSES, LeadStatus, interestLabel } from "@/lib/sheets";
import { saveLeadStatus } from "../actions";

export const dynamic = "force-dynamic";

const DAY = 24 * 60 * 60 * 1000;

const STATUS_STYLE: Record<LeadStatus, string> = {
  New: "bg-mustard-50 text-mustard-700 border-mustard-400",
  Contacted: "bg-sky-50 text-sky-800 border-sky-200",
  Qualified: "bg-violet-50 text-violet-800 border-violet-200",
  Converted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Lost: "bg-ink-50 text-ink-500 border-ink-200",
};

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

function ago(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  if (isNaN(ms)) return "";
  const days = Math.floor(ms / DAY);
  if (days >= 1) return `${days}d ago`;
  const hours = Math.floor(ms / 3600000);
  return hours >= 1 ? `${hours}h ago` : "just now";
}

function whatsappLink(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 10) digits = "91" + digits;
  return digits.length >= 11 ? `https://wa.me/${digits}` : null;
}

type SP = { interest?: string; status?: string; q?: string; saved?: string; error?: string };

export default async function LeadsPage({ searchParams }: { searchParams: SP }) {
  const { data: leads, error } = await fetchLeads();

  const total = leads.length;
  const byStatus = new Map<string, number>();
  for (const l of leads) byStatus.set(l.status, (byStatus.get(l.status) || 0) + 1);
  const byInterest = new Map<string, number>();
  for (const l of leads) byInterest.set(l.interest, (byInterest.get(l.interest) || 0) + 1);
  const interestCodes = [
    ...Object.keys(INTEREST_LABELS).filter((k) => byInterest.has(k)),
    ...Array.from(byInterest.keys()).filter((k) => k && !(k in INTEREST_LABELS)),
  ];

  const status = searchParams.status ?? "";
  const interest = searchParams.interest ?? "";
  const q = (searchParams.q ?? "").trim().toLowerCase();

  const filtered = leads.filter((l) => {
    if (status && l.status !== status) return false;
    if (interest && l.interest !== interest) return false;
    if (!q) return true;
    return [l.name, l.email, l.phone, l.company, l.message, l.notes].some((v) => v.toLowerCase().includes(q));
  });

  const href = (patch: Partial<SP>) => {
    const p = new URLSearchParams();
    const next = { status, interest, q: searchParams.q ?? "", ...patch };
    if (next.status) p.set("status", next.status);
    if (next.interest) p.set("interest", next.interest);
    if (next.q) p.set("q", next.q);
    const s = p.toString();
    return s ? `/admin/leads?${s}` : "/admin/leads";
  };
  const backHref = href({});

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900">Leads</h1>
          <p className="mt-1 text-sm text-ink-500">Set each enquiry&apos;s status as you follow up. It feeds the funnel.</p>
        </div>
        <p className="text-sm text-ink-400">Newest first</p>
      </div>

      {error && <Banner tone="warn">{error}</Banner>}
      {searchParams.error && <Banner tone="warn">Couldn&apos;t save: {searchParams.error}</Banner>}
      {searchParams.saved && !searchParams.error && <Banner tone="ok">Saved.</Banner>}

      <div className="space-y-3">
        <nav className="flex flex-wrap gap-2">
          <Chip href={href({ status: "" })} active={!status} label="All statuses" count={total} />
          {LEAD_STATUSES.map((s) => (
            <Chip key={s} href={href({ status: s })} active={status === s} label={s} count={byStatus.get(s) || 0} />
          ))}
        </nav>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <nav className="flex flex-wrap gap-2">
            <Chip href={href({ interest: "" })} active={!interest} label="All interests" count={total} small />
            {interestCodes.map((code) => (
              <Chip
                key={code}
                href={href({ interest: code })}
                active={interest === code}
                label={interestLabel(code)}
                count={byInterest.get(code) || 0}
                small
              />
            ))}
          </nav>
          <form action="/admin/leads" className="flex gap-2">
            {status && <input type="hidden" name="status" value={status} />}
            {interest && <input type="hidden" name="interest" value={interest} />}
            <input
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Search name, email, notes…"
              className="w-64 rounded-xl border border-ink-100 bg-white px-4 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-mustard-500 focus:outline-none focus:ring-2 focus:ring-mustard-500/30"
            />
            <button className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800">Search</button>
          </form>
        </div>
      </div>

      <section className="space-y-3">
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-ink-100 bg-white px-6 py-12 text-center text-sm text-ink-400 shadow-card">
            {total === 0 ? "No leads yet." : "No leads match this filter."}
          </p>
        )}
        {filtered.map((l) => {
          const wa = l.phone ? whatsappLink(l.phone) : null;
          const justSaved = searchParams.saved === l.id;
          return (
            <article
              key={l.id || l.timestamp}
              className={`grid gap-5 rounded-2xl border bg-white p-5 shadow-card lg:grid-cols-[1fr_20rem] ${
                justSaved ? "border-emerald-300" : "border-ink-100"
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-ink-900">{l.name || "—"}</h3>
                  {l.company && <span className="text-sm text-ink-500">· {l.company}</span>}
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[l.status] || STATUS_STYLE.New}`}>
                    {l.status}
                  </span>
                  <span className="rounded-full bg-ink-50 px-2.5 py-0.5 text-xs font-medium text-ink-700">{interestLabel(l.interest)}</span>
                </div>
                <p className="mt-1 text-xs text-ink-400">
                  {fmtDate(l.timestamp)} · {ago(l.timestamp)}
                  {l.source && <> · via {l.source}</>}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {l.email && (
                    <a href={`mailto:${l.email}`} className="text-ink-700 underline-offset-2 hover:underline">
                      {l.email}
                    </a>
                  )}
                  {l.phone && (
                    <a href={`tel:${l.phone}`} className="text-ink-700 hover:underline">
                      {l.phone}
                    </a>
                  )}
                  {wa && (
                    <a href={wa} target="_blank" rel="noreferrer noopener" className="font-semibold text-emerald-700 hover:underline">
                      WhatsApp
                    </a>
                  )}
                </div>
                {l.message && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-ink-700">{l.message}</p>}
              </div>

              {l.id ? (
                <form action={saveLeadStatus} className="space-y-2 rounded-xl bg-ink-50 p-3">
                  <input type="hidden" name="id" value={l.id} />
                  <input type="hidden" name="back" value={backHref} />
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-ink-500">Status</label>
                  <select
                    name="status"
                    defaultValue={l.status}
                    className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm text-ink-900 focus:border-mustard-500 focus:outline-none"
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <textarea
                    name="notes"
                    defaultValue={l.notes}
                    rows={2}
                    placeholder="Notes (e.g. called, sent brochure)"
                    className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-mustard-500 focus:outline-none"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-ink-400">{l.statusUpdated ? `Updated ${ago(l.statusUpdated)}` : ""}</span>
                    <button className="rounded-lg bg-ink-900 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-ink-800">
                      Save
                    </button>
                  </div>
                </form>
              ) : (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  This lead has no ID yet. Run <code>setup</code> in the Apps Script once to enable status updates.
                </p>
              )}
            </article>
          );
        })}
      </section>

      <p className="text-xs text-ink-400">
        Showing {filtered.length} of {total}.{" "}
        <Link href="/" className="underline-offset-2 hover:underline">
          Back to site
        </Link>
      </p>
    </div>
  );
}

function Banner({ tone, children }: { tone: "ok" | "warn"; children: React.ReactNode }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm ${
        tone === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-900"
      }`}
    >
      {children}
    </div>
  );
}

function Chip({ href, active, label, count, small }: { href: string; active: boolean; label: string; count: number; small?: boolean }) {
  return (
    <Link
      href={href}
      className={`rounded-full border font-medium transition ${small ? "px-3 py-1 text-xs" : "px-3.5 py-1.5 text-sm"} ${
        active ? "border-ink-900 bg-ink-900 text-white" : "border-ink-100 bg-white text-ink-700 hover:border-ink-200"
      }`}
    >
      {label} <span className={active ? "text-mustard-400" : "text-ink-400"}>{count}</span>
    </Link>
  );
}
