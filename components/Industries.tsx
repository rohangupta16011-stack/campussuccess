import {
  Cpu,
  Wheat,
  Car,
  Zap,
  Users2,
  GraduationCap,
  CircuitBoard,
  ShoppingBag,
} from "lucide-react";

const industries = [
  { label: "Information Technology", icon: Cpu },
  { label: "Agriculture", icon: Wheat },
  { label: "Automobile", icon: Car },
  { label: "Power & Energy", icon: Zap },
  { label: "HR & Consulting", icon: Users2 },
  { label: "EdTech", icon: GraduationCap },
  { label: "Electronics & Commodities", icon: CircuitBoard },
  { label: "FMCG", icon: ShoppingBag },
];

const roles = [
  "Consultants",
  "Software Developers",
  "QA Professionals",
  "Marketing & Sales",
  "Graphic Designers",
  "AI / ML Professionals",
  "Engineers",
  "BPO & Customer Support",
];

export default function Industries() {
  return (
    <section id="industries" className="section bg-ink-900 text-white">
      <div className="container max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-mustard-400">
              <span className="h-1.5 w-1.5 rounded-full bg-mustard-500" />
              Reach
            </span>
            <h2 className="mt-5 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.5rem]">
              Industries served &amp;{" "}
              <span className="text-mustard-400">roles hired</span>.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
              Diverse domains, every experience level. We have successfully
              built teams across early-stage startups, mid-market firms, and
              large enterprises.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {industries.map((i) => {
                const Icon = i.icon;
                return (
                  <div
                    key={i.label}
                    className="flex flex-col items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-mustard-500/40 hover:bg-white/[0.06]"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-mustard-500 text-ink-900">
                      <Icon size={18} strokeWidth={2.2} />
                    </span>
                    <span className="text-sm font-semibold leading-snug text-white">
                      {i.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
                Hiring expertise across roles
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {roles.map((r) => (
                  <span
                    key={r}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
