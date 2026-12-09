import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import { SERVICE_PAGES, getServicePage } from "@/lib/service-pages";

const SITE_URL = "https://www.campussuccess.in";

export function generateStaticParams() {
  return SERVICE_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) return {};
  const path = `/services/${page.slug}`;
  return {
    title: page.metaTitle,
    description: page.description,
    alternates: { canonical: path },
    openGraph: { title: page.title, description: page.description, url: path, type: "website" },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) notFound();
  const url = `${SITE_URL}/services/${page.slug}`;
  const others = SERVICE_PAGES.filter((p) => p.slug !== page.slug);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.title,
      description: page.description,
      url,
      areaServed: "IN",
      provider: { "@type": "Organization", name: "Campus Success", url: `${SITE_URL}/` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: page.title, item: url },
      ],
    },
  ];

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-ink-50/40 pb-20 pt-32 sm:pt-36">
        <div className="container max-w-3xl">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            {page.eyebrow}
          </span>
          <h1 className="mt-5 section-title">{page.title}</h1>
          <p className="section-lead">{page.intro}</p>

          <div className="mt-10 grid gap-6">
            {page.sections.map((s) => (
              <section key={s.heading} className="card">
                <h2 className="font-display text-xl font-bold text-ink-900">{s.heading}</h2>
                <ul className="mt-4 space-y-2.5">
                  {s.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-ink-700">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-mustard-600" strokeWidth={2.2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <a href={page.cta.href} className="btn-primary mt-10 inline-flex items-center gap-2">
            {page.cta.label} <ArrowRight size={16} />
          </a>

          <section className="mt-16" aria-labelledby="faq">
            <h2 id="faq" className="font-display text-2xl font-bold text-ink-900">
              Frequently asked questions
            </h2>
            <div className="mt-6 space-y-3">
              {page.faqs.map((f) => (
                <details key={f.q} className="card group">
                  <summary className="cursor-pointer list-none font-semibold text-ink-900">{f.q}</summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink-700">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <nav className="mt-16 border-t border-ink-100 pt-8" aria-label="Other services">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-500">Other services</p>
            <ul className="mt-3 space-y-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/services/${o.slug}`} className="font-semibold text-ink-900 hover:text-mustard-600">
                    {o.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
      <Footer />
      <WhatsAppFAB />
    </>
  );
}
