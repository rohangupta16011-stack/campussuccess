import {
  GraduationCap,
  Building2,
  Linkedin,
} from "lucide-react";

const expertise = [
  "HR Business Partnering (HRBP)",
  "Talent Acquisition & Recruitment Strategy",
  "Workforce Planning & Org. Development",
  "Employee Lifecycle Management",
  "Performance Management Systems (PMS)",
  "HR Operations, Payroll & Compliance",
  "Employee Engagement & Culture",
  "HR Analytics & HR Technology",
  "AI & Digital Transformation in HR",
];

export default function Founder() {
  return (
    <section id="founder" className="section">
      <div className="container max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-mustard-100 to-transparent blur-xl" aria-hidden />
              <div className="relative overflow-hidden rounded-3xl border border-ink-100 bg-white p-8 shadow-card">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-ink-900 font-display text-3xl font-extrabold text-mustard-500">
                    AG
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-ink-900">
                      Anikita Gupta
                    </h3>
                    <p className="text-sm font-semibold text-ink-500">
                      Founder &amp; Management Lead
                    </p>
                  </div>
                </div>

                <ul className="mt-6 space-y-3 text-sm">
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-mustard-50 text-mustard-600">
                      <GraduationCap size={16} />
                    </span>
                    <span className="text-ink-700">
                      Alumnus of <strong className="text-ink-900">IIM Kozhikode</strong>
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-mustard-50 text-mustard-600">
                      <Building2 size={16} />
                    </span>
                    <span className="text-ink-700">
                      <strong className="text-ink-900">7+ years</strong> in HR Business Partnering, Talent Acquisition &amp; HR Transformation
                    </span>
                  </li>
                </ul>

                <a
                  href="https://www.linkedin.com/company/campus-success/"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-900 hover:text-mustard-600"
                  aria-label="Connect with Campus Success on LinkedIn"
                >
                  <Linkedin size={16} /> Connect on LinkedIn
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              About the founder
            </span>
            <h2 className="mt-5 section-title">
              An HR leader on a mission to{" "}
              <span className="text-mustard-600">bridge industry &amp; talent</span>.
            </h2>
            <p className="section-lead">
              An accomplished HR Business Partner and talent management
              professional with 7+ years of experience across consulting, IT,
              education, and business operations. Driven by a vision to bridge
              the gap between industry and talent, Anikita is committed to
              empowering organizations, institutions, and professionals
              through strategic recruitment, employability enhancement, and
              future-ready learning solutions.
            </p>

            <div className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                Core expertise
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {expertise.map((e) => (
                  <span
                    key={e}
                    className="rounded-full border border-ink-100 bg-white px-3.5 py-1.5 text-xs font-medium text-ink-700 shadow-sm"
                  >
                    {e}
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
