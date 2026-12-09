import Image from "next/image";
import { Mail, Phone, Linkedin } from "lucide-react";

const footerLinks = [
  {
    title: "Services",
    items: [
      { label: "Corporate Recruitment", href: "/services/corporate-recruitment" },
      { label: "Employee Lifecycle", href: "/services/corporate-recruitment" },
      { label: "Institution Programs", href: "/services/institution-programs" },
      { label: "Career Programs", href: "/services/career-courses" },
    ],
  },
  {
    title: "Courses",
    items: [
      { label: "Product Management", href: "/#courses" },
      { label: "AI Product Management", href: "/#courses" },
      { label: "Generative AI", href: "/#courses" },
      { label: "HR Management", href: "/#courses" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About", href: "/#founder" },
      { label: "Why Us", href: "/#why-us" },
      { label: "Industries", href: "/#industries" },
      { label: "Apply for Jobs", href: "/apply" },
      { label: "Contact", href: "/#contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-ink-900 text-white/80">
      <div className="container max-w-6xl py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="relative inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-mustard-500">
                <Image src="/logo.png" alt="Campus Success" width={44} height={44} />
              </span>
              <div className="leading-tight">
                <p className="font-display text-lg font-bold text-white">
                  Campus Success
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mustard-400">
                  Talent · Learning · Careers
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
              Bridging industry, educational institutions, and aspiring
              professionals through recruitment, employability training, and
              future-ready learning solutions.
            </p>

            <div className="mt-6 space-y-2 text-sm">
              <a
                href="mailto:anikita@campussuccess.in"
                className="flex items-center gap-2 text-white/80 hover:text-white"
              >
                <Mail size={15} className="text-mustard-400" />
                anikita@campussuccess.in
              </a>
              <a
                href="tel:+919877419210"
                className="flex items-center gap-2 text-white/80 hover:text-white"
              >
                <Phone size={15} className="text-mustard-400" />
                +91 98774 19210
              </a>
              <a
                href="https://www.linkedin.com/company/campus-success/"
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-2 text-white/80 hover:text-white"
              >
                <Linkedin size={15} className="text-mustard-400" />
                LinkedIn
              </a>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              {footerLinks.map((col) => (
                <div key={col.title}>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mustard-400">
                    {col.title}
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {col.items.map((i) => (
                      <li key={i.label}>
                        <a
                          href={i.href}
                          className="text-white/75 transition hover:text-white"
                        >
                          {i.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Campus Success. All rights reserved.</p>
          <p>
            Talent. Learning. Career transformation. ·{" "}
            <a href="/#top" className="hover:text-white">
              Back to top ↑
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
