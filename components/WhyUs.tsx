import { Target, Sparkles, Handshake, TrendingUp } from "lucide-react";

const pillars = [
  {
    icon: Target,
    title: "Industry-aligned outcomes",
    body: "Programs and recruitment built around what employers actually need today — and tomorrow.",
  },
  {
    icon: Sparkles,
    title: "AI-forward curriculum",
    body: "From Product Management to HR, our courses bake in modern AI tools and workflows.",
  },
  {
    icon: Handshake,
    title: "End-to-end partnership",
    body: "From talent acquisition to full-cycle HR, we are an extension of your people function.",
  },
  {
    icon: TrendingUp,
    title: "Career-first approach",
    body: "Resume reviews, interview prep, placement assistance — we stay invested in your growth.",
  },
];

export default function WhyUs() {
  return (
    <section id="why-us" className="section">
      <div className="container max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Why Campus Success
            </span>
            <h2 className="mt-5 section-title">
              Built on{" "}
              <span className="text-mustard-600">experience</span>, focused on{" "}
              <span className="text-mustard-600">outcomes</span>.
            </h2>
            <p className="section-lead">
              We believe great careers and great organizations are built the
              same way — through clarity of purpose, practical skill, and
              relationships that last. Our work spans IT, EdTech, FMCG,
              Agriculture, Power, and more.
            </p>
            <div className="mt-8 rounded-2xl border border-mustard-100 bg-mustard-50/70 p-6">
              <p className="font-display text-lg font-semibold text-ink-900">
                “To connect talent, education, and industry by creating
                opportunities for growth, employability, and professional
                success.”
              </p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                — Our core purpose
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              {pillars.map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.title}
                    className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition hover:shadow-cardHover"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ink-900 text-mustard-500">
                      <Icon size={20} strokeWidth={2.2} />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-ink-900">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-500">
                      {p.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
