import type { Metadata } from "next";
import { Briefcase, Clock, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import ApplyForm from "@/components/ApplyForm";

export const metadata: Metadata = {
  title: "Apply for Jobs",
  description:
    "Looking for your next role? Share your profile with Campus Success and we'll match you with relevant openings across IT and Non-IT companies.",
  alternates: { canonical: "/apply" },
};

const POINTS = [
  { icon: Briefcase, text: "IT & Non-IT openings, from freshers to leadership roles" },
  { icon: Clock, text: "Takes about 3 minutes, with your resume ready" },
  { icon: ShieldCheck, text: "Your profile is shared only for relevant openings" },
];

export default function ApplyPage() {
  return (
    <>
      <Navbar />
      <main className="bg-ink-50/40 pb-20 pt-32 sm:pt-36">
        <div className="container max-w-3xl">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Careers
          </span>
          <h1 className="mt-5 section-title">
            Apply for <span className="text-mustard-600">open positions</span>
          </h1>
          <p className="section-lead">
            We hire for companies across IT, sales, HR, operations, BPO and more. Share your profile once and we&apos;ll
            reach out when a role matches your experience.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-2.5 text-sm text-ink-700">
                <Icon size={18} className="mt-0.5 shrink-0 text-mustard-600" />
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <ApplyForm />
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppFAB />
    </>
  );
}
