"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/#courses", label: "Courses" },
  { href: "/#why-us", label: "Why Us" },
  { href: "/#founder", label: "About" },
  { href: "/#industries", label: "Industries" },
  { href: "/apply", label: "Jobs" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-ink-100 bg-white/90 shadow-sm backdrop-blur-md"
          : "border-white/0 bg-white/80 backdrop-blur-md"
      }`}
    >
      <div className="container max-w-6xl flex h-20 items-center justify-between sm:h-24">
        <a href="/#top" className="flex items-center gap-3.5" aria-label="Campus Success — home">
          <span className="relative inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-mustard-500 ring-1 ring-mustard-600/30 shadow-sm sm:h-16 sm:w-16">
            <Image
              src="/logo.png"
              alt="Campus Success logo"
              width={64}
              height={64}
              priority
              className="h-14 w-14 object-cover sm:h-16 sm:w-16"
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-extrabold text-ink-900 sm:text-xl">
              Campus Success
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500 sm:text-xs">
              Talent · Learning · Careers
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-ink-700 transition hover:text-ink-900"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a href="/#contact" className="btn-accent">
            Get in touch
          </a>
        </div>

        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-ink-100 bg-white text-ink-700 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-ink-100 bg-white">
          <nav className="container max-w-6xl py-4 flex flex-col gap-1" aria-label="Mobile">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-ink-800 hover:bg-ink-50"
              >
                {l.label}
              </a>
            ))}
            <a
              href="/#contact"
              onClick={() => setOpen(false)}
              className="btn-accent mt-2 w-full"
            >
              Get in touch
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
