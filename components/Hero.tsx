"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, Briefcase, GraduationCap, Users } from "lucide-react";

const stats = [
  { value: "7+", label: "Years of HR expertise" },
  { value: "50+", label: "Professionals trained" },
  { value: "10+", label: "Industries served" },
];

// Free, properly-licensed photos from Unsplash. Swap any URL freely.
const slides = [
  {
    id: "corporate",
    label: "Corporate Recruitment",
    caption: "Hiring talent across IT and Non-IT industries",
    icon: Briefcase,
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2400&q=80",
  },
  {
    id: "institutions",
    label: "Educational Institutions",
    caption: "Bridging the academia–industry gap",
    icon: GraduationCap,
    image:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=2400&q=80",
  },
  {
    id: "training",
    label: "Career & Training",
    caption: "Future-ready courses with placement assistance",
    icon: Users,
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=2400&q=80",
  },
];

const ROTATE_MS = 5000;

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % slides.length),
      ROTATE_MS
    );
    return () => clearInterval(id);
  }, [paused]);

  // Preload the other slide images so transitions are instant
  useEffect(() => {
    slides.forEach((s) => {
      const img = new window.Image();
      img.src = s.image;
    });
  }, []);

  const current = slides[active];
  const CurrentIcon = current.icon;

  return (
    <section
      id="top"
      className="relative isolate overflow-hidden pt-32 sm:pt-36 lg:pt-44"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slideshow images — each absolutely positioned, crossfaded with opacity */}
      <div className="absolute inset-0 -z-20" aria-hidden>
        {slides.map((s, i) => (
          <div
            key={s.id}
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-[1200ms] ease-in-out"
            style={{
              backgroundImage: `url('${s.image}')`,
              opacity: i === active ? 1 : 0,
            }}
          />
        ))}
        {/* Subtle Ken-Burns vibe via slow scale on the active layer */}
      </div>

      {/* Gradient + tint overlay for legibility */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, rgba(11,26,43,0.80) 0%, rgba(11,26,43,0.62) 45%, rgba(11,26,43,0.88) 100%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72"
        style={{
          background:
            "radial-gradient(60% 80% at 80% 0%, rgba(229,184,58,0.30), transparent 60%)",
        }}
        aria-hidden
      />

      <div className="container max-w-5xl pb-28 text-center sm:pb-32 lg:pb-36">
        {/* Live caption pill — swaps with each slide */}
        <div
          key={current.id}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-mustard-400 backdrop-blur animate-[fadeUp_500ms_ease-out]"
        >
          <CurrentIcon size={14} strokeWidth={2.4} />
          {current.label}
        </div>

        <h1 className="mt-7 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[4rem]">
          Bridging{" "}
          <span className="relative inline-block">
            <span className="relative z-10 text-mustard-400">
              industry, institutions
            </span>
          </span>
          <br className="hidden sm:block" /> and aspiring professionals.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
          Campus Success partners with organizations, educational institutions,
          and individuals — delivering recruitment, employability training, and
          future-ready career programs that create real outcomes.
        </p>

        {/* Per-slide sub-caption */}
        <p
          key={`cap-${current.id}`}
          className="mx-auto mt-4 max-w-xl text-sm font-medium text-mustard-300 animate-[fadeUp_500ms_ease-out]"
        >
          {current.caption}
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a href="#contact" className="btn-accent shadow-lg shadow-black/20">
            Partner with us <ArrowRight size={16} />
          </a>
          <a
            href="#services"
            className="btn border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/15"
          >
            Explore services
          </a>
        </div>

        <ul className="mx-auto mt-9 flex max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/80">
          <li className="flex items-center gap-2">
            <BadgeCheck size={16} className="text-mustard-400" />
            Founder-led HR expertise
          </li>
          <li className="flex items-center gap-2">
            <BadgeCheck size={16} className="text-mustard-400" />
            Industry-aligned curriculum
          </li>
          <li className="flex items-center gap-2">
            <BadgeCheck size={16} className="text-mustard-400" />
            End-to-end employee lifecycle
          </li>
        </ul>

        {/* Slide indicator dots */}
        <div
          className="mt-10 flex items-center justify-center gap-2.5"
          role="tablist"
          aria-label="Hero slideshow"
        >
          {slides.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === active}
              aria-label={`Show ${s.label} slide`}
              onClick={() => setActive(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === active
                  ? "w-8 bg-mustard-400"
                  : "w-3 bg-white/35 hover:bg-white/55"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Floating stats card that bridges hero into next section */}
      <div className="container max-w-5xl relative z-10 -mb-16 translate-y-16">
        <div className="grid grid-cols-3 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-cardHover sm:rounded-3xl">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`px-4 py-6 text-center sm:px-6 sm:py-8 ${
                i < stats.length - 1 ? "border-r border-ink-100" : ""
              }`}
            >
              <div className="font-display text-2xl font-extrabold text-ink-900 sm:text-4xl">
                {s.value}
              </div>
              <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 sm:text-xs">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
