import Link from "next/link";
import { fetchFunnelSessions, fetchLeads, SessionRow } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90] as const;

// Step bits written by the Apps Script (see apps-script/Code.gs EVENT_BITS).
const BIT = { visit: 1, offerings: 2, contact: 4, formStart: 8, lead: 16, whatsapp: 32, email: 64, phone: 128, application: 256 };

// A session "reached" a website step if it hit that step or any later one,
// so the funnel always narrows even when visitors jump straight to the form.
const WEB_STEPS = [
  { key: "visit", label: "Visited the site", mask: 1 | 2 | 4 | 8 | 16 },
  { key: "offerings", label: "Looked at Services / Courses", mask: 2 | 4 | 8 | 16 },
  { key: "contact", label: "Reached the contact form", mask: 4 | 8 | 16 },
  { key: "formStart", label: "Started filling the form", mask: 8 | 16 },
  { key: "lead", label: "Submitted an enquiry", mask: 16 },
];

const PIPELINE_STEPS = [
  { label: "Enquiries received", statuses: ["New", "Contacted", "Qualified", "Converted", "Lost"] },
  { label: "Contacted", statuses: ["Contacted", "Qualified", "Converted"] },
  { label: "Qualified", statuses: ["Qualified", "Converted"] },
  { label: "Converted", statuses: ["Converted"] },
];

const istDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });

function pct(n: number, d: number) {
  if (!d) return "—";
  const v = (n / d) * 100;
  return `${v < 10 && v > 0 ? v.toFixed(1) : Math.round(v)}%`;
}

function has(row: SessionRow, mask: number) {
  return (row[3] & mask) !== 0;
}

export default async function FunnelPage({ searchParams }: { searchParams: { days?: string } }) {
  const days = RANGES.includes(Number(searchParams.days) as (typeof RANGES)[number]) ? Number(searchParams.days) : 30;

  const [sessionsRes, leadsRes] = await Promise.all([fetchFunnelSessions(days), fetchLeads()]);
  const sessions = sessionsRes.data;
  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  const leads = leadsRes.data.filter((l) => new Date(l.timestamp).getTime() >= since);
  const error = sessionsRes.error || leadsRes.error;

  // Website funnel
  const web = WEB_STEPS.map((s) => ({ ...s, count: sessions.filter((r) => has(r, s.mask)).length }));
  // Pipeline funnel (leads received in the window, by current status)
  const pipeline = PIPELINE_STEPS.map((s) => ({ ...s, count: leads.filter((l) => s.statuses.includes(l.status)).length }));
  const lost = leads.filter((l) => l.status === "Lost").length;
  const stillNew = leads.filter((l) => l.status === "New").length;

  const visits = web[0].count;
  const converted = pipeline[3].count;
  const top = Math.max(visits, pipeline[0].count, 1);

  const directContacts = {
    whatsapp: sessions.filter((r) => has(r, BIT.whatsapp)).length,
    email: sessions.filter((r) => has(r, BIT.email)).length,
    phone: sessions.filter((r) => has(r, BIT.phone)).length,
    applications: sessions.filter((r) => has(r, BIT.application)).length,
  };

  // By source
  type SourceRow = { source: string; visits: number; contact: number; formStart: number; leads: number; converted: number };
  const bySource = new Map<string, SourceRow>();
  const row = (source: string) => {
    let r = bySource.get(source);
    if (!r) bySource.set(source, (r = { source, visits: 0, contact: 0, formStart: 0, leads: 0, converted: 0 }));
    return r;
  };
  for (const s of sessions) {
    const r = row(s[1] || "Direct");
    r.visits++;
    if (has(s, 4 | 8 | 16)) r.contact++;
    if (has(s, 8 | 16)) r.formStart++;
  }
  for (const l of leads) {
    const r = row(l.source || "Not tracked");
    r.leads++;
    if (l.status === "Converted") r.converted++;
  }
  const sources = Array.from(bySource.values()).sort((a, b) => b.visits - a.visits || b.leads - a.leads);

  // By device
  const devices = ["mobile", "desktop"].map((d) => {
    const ds = sessions.filter((s) => s[2] === d);
    return { device: d, visits: ds.length, leads: ds.filter((s) => has(s, 16)).length };
  });

  // Daily trend
  const dayKeys: string[] = [];
  for (let i = days - 1; i >= 0; i--) dayKeys.push(istDate.format(new Date(Date.now() - i * 86400000)));
  const visitsByDay = new Map<string, number>();
  for (const s of sessions) visitsByDay.set(s[0], (visitsByDay.get(s[0]) || 0) + 1);
  const leadsByDay = new Map<string, number>();
  for (const l of leads) {
    const k = istDate.format(new Date(l.timestamp));
    leadsByDay.set(k, (leadsByDay.get(k) || 0) + 1);
  }
  const maxDay = Math.max(1, ...dayKeys.map((k) => visitsByDay.get(k) || 0));

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900">Funnel</h1>
          <p className="mt-1 text-sm text-ink-500">From first visit to converted client · last {days} days</p>
        </div>
        <div className="flex gap-1 rounded-xl bg-white p-1 shadow-card">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/admin?days=${r}`}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
                r === days ? "bg-ink-900 text-white" : "text-ink-500 hover:text-ink-900"
              }`}
            >
              {r} days
            </Link>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Visits" value={visits} />
        <Stat label="Enquiries" value={pipeline[0].count} sub={`${pct(pipeline[0].count, visits)} of visits`} />
        <Stat label="Converted" value={converted} sub={`${pct(converted, pipeline[0].count)} of enquiries`} />
        <Stat label="Awaiting first contact" value={stillNew} sub={stillNew ? "Status still New" : "All caught up"} highlight={stillNew > 0} />
      </section>

      <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-ink-900">Full funnel</h2>
        <p className="mt-1 text-xs text-ink-400">
          Bars are scaled to visits. The % is the share of the previous step that moved on.
        </p>

        <StageLabel>On the website (tracked visits)</StageLabel>
        <div className="space-y-2">
          {web.map((s, i) => (
            <FunnelBar key={s.key} label={s.label} count={s.count} top={top} prev={i ? web[i - 1].count : undefined} tone="ink" />
          ))}
        </div>

        <StageLabel>After the enquiry (status you set in Leads)</StageLabel>
        <div className="space-y-2">
          {pipeline.map((s, i) => (
            <FunnelBar
              key={s.label}
              label={s.label}
              count={s.count}
              top={top}
              prev={i ? pipeline[i - 1].count : undefined}
              tone={i === pipeline.length - 1 ? "green" : "mustard"}
            />
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-500">
          Lost: <span className="font-semibold text-maroon-500">{lost}</span>
          <span className="mx-2 text-ink-200">·</span>
          Direct contact clicks: WhatsApp <b>{directContacts.whatsapp}</b>, email <b>{directContacts.email}</b>, phone{" "}
          <b>{directContacts.phone}</b>
          <span className="mx-2 text-ink-200">·</span>
          Job applications (/apply): <b>{directContacts.applications}</b>
          <span className="block text-xs text-ink-400">
            People who click WhatsApp, email or phone reach you outside the form, so they don&apos;t appear as enquiries.
          </span>
        </p>
      </section>

      <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold text-ink-900">Visits and enquiries per day</h2>
          <p className="text-xs text-ink-400">
            <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-ink-200" />
            visits
            <span className="ml-3 mr-1 inline-block h-2 w-2 rounded-full bg-mustard-500" />
            enquiries
          </p>
        </div>
        <div className="mt-6 flex h-40 items-end gap-[2px]">
          {dayKeys.map((k) => {
            const v = visitsByDay.get(k) || 0;
            const l = leadsByDay.get(k) || 0;
            return (
              <div key={k} className="group relative flex h-full flex-1 flex-col items-center justify-end" title={`${k}: ${v} visits, ${l} enquiries`}>
                {l > 0 && (
                  <span className="mb-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-mustard-500 px-1 text-[10px] font-bold text-ink-900">
                    {l}
                  </span>
                )}
                <div className="w-full rounded-t bg-ink-200 group-hover:bg-ink-400" style={{ height: `${(v / maxDay) * 100}%`, minHeight: v ? 2 : 0 }} />
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-ink-400">
          <span>{dayKeys[0]}</span>
          <span>{dayKeys[dayKeys.length - 1]}</span>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card lg:col-span-2">
          <h2 className="px-6 pt-6 font-display text-lg font-bold text-ink-900">Where visitors come from</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-ink-50 text-xs uppercase tracking-[0.08em] text-ink-500">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold">Source</th>
                  <th className="px-4 py-2.5 font-semibold">Visits</th>
                  <th className="px-4 py-2.5 font-semibold">Reached form</th>
                  <th className="px-4 py-2.5 font-semibold">Enquiries</th>
                  <th className="px-4 py-2.5 font-semibold">Visit → enquiry</th>
                  <th className="px-4 py-2.5 font-semibold">Converted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {sources.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-400">
                      No data yet.
                    </td>
                  </tr>
                )}
                {sources.map((s) => (
                  <tr key={s.source}>
                    <td className="px-4 py-2.5 text-left font-medium text-ink-900">{s.source}</td>
                    <td className="px-4 py-2.5 text-ink-700">{s.visits}</td>
                    <td className="px-4 py-2.5 text-ink-700">{s.contact}</td>
                    <td className="px-4 py-2.5 text-ink-700">{s.leads}</td>
                    <td className="px-4 py-2.5 font-semibold text-ink-900">{pct(s.leads, s.visits)}</td>
                    <td className="px-4 py-2.5 text-emerald-700">{s.converted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-6 py-3 text-xs text-ink-400">
            Tag links you share with <code>?utm_source=…</code> (e.g. <code>?utm_source=linkedin-post</code>) to see them as their own row.
          </p>
        </section>

        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-ink-900">Mobile vs desktop</h2>
          <div className="mt-4 space-y-4">
            {devices.map((d) => (
              <div key={d.device}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium capitalize text-ink-900">{d.device}</span>
                  <span className="text-ink-500">
                    {d.visits} visits · {d.leads} enquiries
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-50">
                  <div className="h-full rounded-full bg-ink-700" style={{ width: `${visits ? (d.visits / visits) * 100 : 0}%` }} />
                </div>
                <p className="mt-1 text-xs text-ink-400">Converts at {pct(d.leads, d.visits)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <p className="text-xs text-ink-400">
        Website steps are counted once per browser visit. Enquiries, statuses and conversions come from the Google
        Sheet, so they include enquiries from before tracking started and from visitors who block tracking.
      </p>
    </div>
  );
}

function Stat({ label, value, sub, highlight }: { label: string; value: number; sub?: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border bg-white p-5 shadow-card ${highlight ? "border-mustard-500" : "border-ink-100"}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-ink-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-400">{sub}</p>}
    </div>
  );
}

function StageLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-maroon-500">{children}</p>;
}

function FunnelBar({
  label,
  count,
  top,
  prev,
  tone,
}: {
  label: string;
  count: number;
  top: number;
  prev?: number;
  tone: "ink" | "mustard" | "green";
}) {
  const color = tone === "ink" ? "bg-ink-700" : tone === "mustard" ? "bg-mustard-500" : "bg-emerald-600";
  const width = Math.max((count / top) * 100, count ? 1.5 : 0);
  return (
    <div className="grid grid-cols-[minmax(0,13rem)_1fr_auto] items-center gap-3 text-sm">
      <span className="truncate text-ink-700">{label}</span>
      <div className="h-7 overflow-hidden rounded-lg bg-ink-50">
        <div className={`flex h-full items-center rounded-lg px-2 text-xs font-bold text-white ${color}`} style={{ width: `${width}%` }}>
          {count > 0 && width > 8 ? count : ""}
        </div>
      </div>
      <span className="w-28 text-right text-xs text-ink-500">
        <b className="text-ink-900">{count}</b>
        {prev !== undefined && <span className="ml-1.5">({pct(count, prev)})</span>}
      </span>
    </div>
  );
}

