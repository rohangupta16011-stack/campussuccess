import { Cpu, Users, ArrowRight } from "lucide-react";

const tracks = [
  {
    title: "Technology & Product Management",
    icon: Cpu,
    description:
      "Practical, role-oriented programs for aspiring and current product professionals.",
    courses: [
      "Product Management",
      "AI Product Management",
      "Generative AI",
      "Project Management",
    ],
    accent: "bg-mustard-500",
    accentText: "text-ink-900",
  },
  {
    title: "Human Resource Management",
    icon: Users,
    description:
      "Future-ready HR programs combining strategy, operations, and AI-driven HR.",
    courses: [
      "HR Management",
      "Payroll Management",
      "HR Strategy",
      "Use of AI in HR",
    ],
    accent: "bg-ink-900",
    accentText: "text-mustard-500",
  },
];

export default function Courses() {
  return (
    <section id="courses" className="section bg-ink-50/50">
      <div className="container max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Future-ready learning
            </span>
            <h2 className="mt-5 section-title">
              Industry-oriented courses built for{" "}
              <span className="text-mustard-600">real outcomes</span>.
            </h2>
            <p className="section-lead">
              Designed to help students, freshers, and working professionals
              build practical skills, improve employability, and stay aligned
              with evolving industry trends.
            </p>
          </div>
          <a href="#contact" className="btn-ghost self-start sm:self-auto">
            Enquire about cohorts <ArrowRight size={16} />
          </a>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {tracks.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.title}
                className="rounded-2xl border border-ink-100 bg-white p-7 shadow-card transition hover:shadow-cardHover"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${t.accent} ${t.accentText}`}
                  >
                    <Icon size={22} strokeWidth={2.2} />
                  </span>
                  <h3 className="font-display text-xl font-bold text-ink-900">
                    {t.title}
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-500">
                  {t.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {t.courses.map((c) => (
                    <div
                      key={c}
                      className="rounded-xl border border-ink-100 bg-ink-50/60 px-4 py-3 text-sm font-semibold text-ink-800"
                    >
                      {c}
                    </div>
                  ))}
                </div>

                <a
                  href="#contact"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900 hover:text-mustard-600"
                >
                  Talk to a programme advisor <ArrowRight size={15} />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
