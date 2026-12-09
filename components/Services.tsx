import {
  Briefcase,
  GraduationCap,
  UserRound,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const services = [
  {
    id: "corporate",
    page: "/services/corporate-recruitment",
    eyebrow: "For Corporates",
    title: "Corporate Partnership",
    icon: Briefcase,
    blurb:
      "End-to-end recruitment and complete employee lifecycle management for IT and Non-IT organizations.",
    items: [
      "Skilled, semi-skilled & unskilled workforce hiring",
      "Freshers, experienced & leadership talent",
      "Talent acquisition, onboarding & HR operations",
      "Payroll, compliance & performance management",
      "Employee engagement, L&D & exit management",
    ],
    cta: "Hire with Campus Success",
    accent: "from-mustard-500/15 to-transparent",
    iconBg: "bg-mustard-500",
    iconColor: "text-ink-900",
  },
  {
    id: "institutions",
    page: "/services/institution-programs",
    eyebrow: "For Educational Institutions",
    title: "Institution Partnership Programs",
    icon: GraduationCap,
    blurb:
      "Bridge the academia–industry gap and lift student employability through hands-on, industry-led programs.",
    items: [
      "Mock interviews & interview preparation",
      "Group discussions (GDs) & case studies",
      "Aptitude tests & mock assessments",
      "Employability training & soft skills",
      "Industry-readiness & career counselling",
    ],
    cta: "Partner with your campus",
    accent: "from-maroon-500/15 to-transparent",
    iconBg: "bg-maroon-500",
    iconColor: "text-white",
  },
  {
    id: "individuals",
    page: "/services/career-courses",
    eyebrow: "For Individuals",
    title: "Career & Professional Development",
    icon: UserRound,
    blurb:
      "Future-ready, practical courses plus placement assistance for students, freshers, and working professionals.",
    items: [
      "Industry-oriented professional courses",
      "Resume building & profile enhancement",
      "Interview prep & mock interviews",
      "Career counselling & guidance",
      "Skill assessment & job-search support",
    ],
    cta: "Explore courses & placements",
    accent: "from-ink-900/5 to-transparent",
    iconBg: "bg-ink-900",
    iconColor: "text-mustard-500",
  },
];

export default function Services() {
  return (
    <section id="services" className="section">
      <div className="container max-w-6xl">
        <div className="max-w-3xl">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            What we do
          </span>
          <h2 className="mt-5 section-title">
            Three pillars. One mission —{" "}
            <span className="text-mustard-600">career transformation</span>.
          </h2>
          <p className="section-lead">
            We work across the talent ecosystem — partnering with corporates,
            educational institutions, and individuals — to deliver outcomes
            that matter.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <article key={s.id} className="card relative flex flex-col overflow-hidden">
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${s.accent}`}
                  aria-hidden
                />
                <div className="relative flex flex-1 flex-col">
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${s.iconBg} ${s.iconColor} shadow-sm`}
                  >
                    <Icon size={22} strokeWidth={2.2} />
                  </span>
                  <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-500">
                    {s.eyebrow}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold text-ink-900">
                    {s.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-500">
                    {s.blurb}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {s.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-ink-700"
                      >
                        <CheckCircle2
                          size={16}
                          className="mt-0.5 shrink-0 text-mustard-600"
                          strokeWidth={2.2}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={s.page}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900 hover:text-mustard-600"
                  >
                    {s.cta}{" "}
                    <ArrowRight
                      size={15}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
