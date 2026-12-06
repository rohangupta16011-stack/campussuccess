"use client";

import { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { GOOGLE_SHEETS_ENDPOINT } from "@/lib/sheets";
import { getAttribution, getSessionId, track } from "@/lib/track";

type Status = "idle" | "submitting" | "success" | "error";

export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [interest, setInterest] = useState<string>("");

  function handleReset(form: HTMLFormElement) {
    form.reset();
    setInterest("");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    if (
      !GOOGLE_SHEETS_ENDPOINT ||
      (GOOGLE_SHEETS_ENDPOINT as string).startsWith("YOUR_")
    ) {
      setStatus("error");
      setErrorMsg(
        "The contact form is not yet wired up. Add your Google Apps Script URL in components/Contact.tsx."
      );
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);

    // Honeypot check — bots will tick this; humans won't.
    if (formData.get("botcheck")) {
      setStatus("success"); // silently drop
      handleReset(form);
      return;
    }

    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      company: String(formData.get("company") || ""),
      interest: String(formData.get("interest") || ""),
      message: String(formData.get("message") || ""),
      page: typeof window !== "undefined" ? window.location.href : "",
      sessionId: getSessionId(),
      source: getAttribution().source,
    };

    try {
      // text/plain avoids a CORS preflight against Apps Script.
      const res = await fetch(GOOGLE_SHEETS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow",
      });

      if (res.ok) {
        track("lead_submit");
        setStatus("success");
        handleReset(form);
      } else {
        setStatus("error");
        setErrorMsg(
          "Submission failed. Please email or WhatsApp us — we'll get back to you."
        );
      }
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        "Network error. Please email or WhatsApp us — we'll get back to you."
      );
    }
  }

  return (
    <section id="contact" className="section bg-ink-50/40">
      <div className="container max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Get in touch
            </span>
            <h2 className="mt-5 section-title">
              Let&apos;s build something{" "}
              <span className="text-mustard-600">together</span>.
            </h2>
            <p className="section-lead">
              Whether you&apos;re hiring talent, partnering for campus
              programs, or kickstarting your own career — we&apos;d love to
              hear from you.
            </p>

            <ul className="mt-8 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-mustard-500 text-ink-900">
                  <Mail size={16} />
                </span>
                <div>
                  <p className="font-semibold text-ink-900">Email</p>
                  <a
                    href="mailto:anikita@campussuccess.in"
                    className="text-ink-500 hover:text-ink-900"
                  >
                    anikita@campussuccess.in
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-mustard-500 text-ink-900">
                  <Phone size={16} />
                </span>
                <div>
                  <p className="font-semibold text-ink-900">Phone / WhatsApp</p>
                  <a
                    href="tel:+919877419210"
                    className="text-ink-500 hover:text-ink-900"
                  >
                    +91 98774 19210
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-mustard-500 text-ink-900">
                  <MapPin size={16} />
                </span>
                <div>
                  <p className="font-semibold text-ink-900">Location</p>
                  <p className="text-ink-500">India · Available globally</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-mustard-500 text-ink-900">
                  <Linkedin size={16} />
                </span>
                <div>
                  <p className="font-semibold text-ink-900">LinkedIn</p>
                  <a
                    href="https://www.linkedin.com/company/campus-success/"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-ink-500 hover:text-ink-900"
                  >
                    /company/campus-success
                  </a>
                </div>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={onSubmit}
              className="rounded-3xl border border-ink-100 bg-white p-7 shadow-card sm:p-9"
            >
              {/* Honeypot field */}
              <input
                type="checkbox"
                name="botcheck"
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Full name" name="name" required />
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                />
                <Field
                  label="Phone / WhatsApp"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  pattern="[0-9+\(\)\- ]{10,}"
                  title="Please enter a valid phone number (at least 10 digits)"
                />
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                    I&apos;m interested in
                  </label>
                  <select
                    name="interest"
                    required
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-ink-100 bg-white px-4 py-3 text-sm text-ink-900 focus:border-mustard-500 focus:outline-none focus:ring-2 focus:ring-mustard-500/30"
                  >
                    <option value="" disabled>
                      Select an option
                    </option>
                    <option value="corporate">
                      Corporate Partnership (Recruitment / HR)
                    </option>
                    <option value="institution">
                      Institutional Partnership
                    </option>
                    <option value="individual">
                      Courses / Placement Assistance
                    </option>
                    <option value="other">Something else</option>
                  </select>
                </div>
              </div>

              {interest === "corporate" && (
                <div className="mt-5 animate-[fadeUp_300ms_ease-out]">
                  <Field
                    label="Company name (optional)"
                    name="company"
                    autoComplete="organization"
                  />
                </div>
              )}

              <div className="mt-5">
                <label className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
                  Message
                </label>
                <textarea
                  name="message"
                  required
                  rows={5}
                  placeholder="Tell us a little about what you're looking for..."
                  className="mt-2 w-full rounded-xl border border-ink-100 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-mustard-500 focus:outline-none focus:ring-2 focus:ring-mustard-500/30"
                />
              </div>

              <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-ink-500">
                  We typically respond within 1 business day.
                </p>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="btn-primary disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {status === "submitting" ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Send message <Send size={16} />
                    </>
                  )}
                </button>
              </div>

              {status === "success" && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                  <span>
                    Thank you — we&apos;ve received your message and will be in
                    touch shortly.
                  </span>
                </div>
              )}
              {status === "error" && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
  pattern,
  title,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  pattern?: string;
  title?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
        {label}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        autoComplete={autoComplete}
        pattern={pattern}
        title={title}
        className="mt-2 w-full rounded-xl border border-ink-100 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-mustard-500 focus:outline-none focus:ring-2 focus:ring-mustard-500/30"
      />
    </div>
  );
}
