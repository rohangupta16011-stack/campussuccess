const organizations = [
  "Klugerkopf Consulting",
  "V'NSPIRE Solutions",
  "Kuber Agro Industries",
  "Teleperformance",
  "Ardour Seeds",
  "Anandita Sales",
  "India Power Corporation",
];

export default function TrustStrip() {
  return (
    <section
      aria-label="Organizations we have worked with"
      className="border-y border-ink-100 bg-ink-50/60"
    >
      <div className="container max-w-6xl pb-10 pt-24 sm:pt-28">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
          Hiring &amp; HR partnerships delivered for
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {organizations.map((o) => (
            <span
              key={o}
              className="font-display text-sm font-semibold text-ink-700/90 sm:text-base"
            >
              {o}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
