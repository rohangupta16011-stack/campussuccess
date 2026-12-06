"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Loader2, Send, Upload, X } from "lucide-react";
import { GOOGLE_SHEETS_ENDPOINT } from "@/lib/sheets";
import { getAttribution, getSessionId, track } from "@/lib/track";

type Status = "idle" | "submitting" | "success" | "error";

const MAX_RESUME_MB = 5;
const RESUME_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
};

const CURRENT_STATUS = ["Student", "Fresher (graduated, not yet working)", "Working professional", "Currently not working"];
const EXPERIENCE = ["Fresher", "Less than 1 year", "1–3 years", "3–5 years", "5–8 years", "8–12 years", "12+ years"];
const FUNCTIONAL_AREAS = [
  "IT / Software",
  "Sales & Business Development",
  "Marketing",
  "Human Resources",
  "Finance & Accounts",
  "Operations",
  "Customer Support / BPO",
  "Engineering / Manufacturing",
  "Design / Creative",
  "Other",
];
const NOTICE = ["Immediate", "15 days", "30 days", "60 days", "90 days"];

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

export default function ApplyForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [currentStatus, setCurrentStatus] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [resumeError, setResumeError] = useState("");
  const [position, setPosition] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Links like /apply?position=Sales%20Executive pre-fill the position.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("position");
    if (p) setPosition(p.slice(0, 200));
  }, []);

  const isWorking = currentStatus === "Working professional" || currentStatus === "Currently not working";

  function onResumeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] || null;
    setResumeError("");
    if (!f) return setResume(null);
    if (!RESUME_TYPES[f.type]) {
      setResumeError("Please upload a PDF or Word (DOC/DOCX) file.");
      e.target.value = "";
      return setResume(null);
    }
    if (f.size > MAX_RESUME_MB * 1024 * 1024) {
      setResumeError(`The file is larger than ${MAX_RESUME_MB} MB. Please upload a smaller file.`);
      e.target.value = "";
      return setResume(null);
    }
    setResume(f);
  }

  function clearResume() {
    setResume(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    if (fd.get("botcheck")) {
      setStatus("success");
      return;
    }
    if (!resume) {
      setResumeError("Please attach your resume.");
      fileRef.current?.focus();
      return;
    }

    setStatus("submitting");
    setErrorMsg("");

    try {
      const payload = {
        type: "application",
        name: String(fd.get("name") || ""),
        email: String(fd.get("email") || ""),
        phone: String(fd.get("phone") || ""),
        city: String(fd.get("city") || ""),
        currentStatus: String(fd.get("currentStatus") || ""),
        experience: String(fd.get("experience") || (isWorking ? "" : "Fresher")),
        currentCompany: String(fd.get("currentCompany") || ""),
        currentRole: String(fd.get("currentRole") || ""),
        qualification: String(fd.get("qualification") || ""),
        positions: String(fd.get("positions") || ""),
        functionalArea: String(fd.get("functionalArea") || ""),
        preferredLocations: String(fd.get("preferredLocations") || ""),
        noticePeriod: String(fd.get("noticePeriod") || ""),
        currentCtc: String(fd.get("currentCtc") || ""),
        expectedCtc: String(fd.get("expectedCtc") || ""),
        linkedin: String(fd.get("linkedin") || ""),
        message: String(fd.get("message") || ""),
        resume: { name: resume.name, mimeType: resume.type, data: await readAsBase64(resume) },
        sessionId: getSessionId(),
        source: getAttribution().source,
      };

      // text/plain avoids a CORS preflight against Apps Script.
      const res = await fetch(GOOGLE_SHEETS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow",
      });
      let ok = res.ok;
      try {
        const json = await res.json();
        ok = ok && json.success !== false;
        if (json.success === false && json.error) setErrorMsg(String(json.error));
      } catch {
        /* non-JSON response: rely on res.ok */
      }

      if (ok) {
        track("application_submit");
        setStatus("success");
        form.reset();
        setCurrentStatus("");
        setPosition("");
        clearResume();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setStatus("error");
        setErrorMsg((m) => m || "Submission failed. Please try again, or email your resume to anikita@campussuccess.in.");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again, or email your resume to anikita@campussuccess.in.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-card sm:p-12">
        <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
        <h2 className="mt-4 font-display text-2xl font-bold text-ink-900">Thank you, your application is in!</h2>
        <p className="mx-auto mt-3 max-w-md text-ink-500">
          Our team reviews every profile. If your experience matches a current opening, we&apos;ll reach out on the
          phone number or email you shared.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => setStatus("idle")} className="btn-ghost">
            Submit another application
          </button>
          <a href="/" className="btn-primary">
            Back to home
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-9"
    >
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

      <Section title="Your details">
        <Field label="Full name" name="name" required autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field
          label="Phone / WhatsApp"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          pattern="[0-9+\(\)\- ]{10,}"
          title="Please enter a valid phone number (at least 10 digits)"
        />
        <Field label="Current city" name="city" required autoComplete="address-level2" />
      </Section>

      <Section title="Education & experience">
        <Select
          label="Current status"
          name="currentStatus"
          required
          options={CURRENT_STATUS}
          value={currentStatus}
          onChange={setCurrentStatus}
        />
        <Field label="Highest qualification" name="qualification" required placeholder="e.g. B.Tech (CSE), MBA (HR)" />
        {isWorking && (
          <>
            <Select label="Total work experience" name="experience" required options={EXPERIENCE} />
            <Select label="Notice period" name="noticePeriod" options={NOTICE} />
            <Field label="Current / last company" name="currentCompany" autoComplete="organization" />
            <Field label="Current / last job title" name="currentRole" autoComplete="organization-title" />
            <Field label="Current CTC (₹ lakhs per year)" name="currentCtc" inputMode="decimal" placeholder="e.g. 4.5" />
            <Field label="Expected CTC (₹ lakhs per year)" name="expectedCtc" inputMode="decimal" placeholder="e.g. 6" />
          </>
        )}
      </Section>

      <Section title="What you're looking for">
        <div className="sm:col-span-2">
          <Label required>Position / roles you&apos;re interested in</Label>
          <input
            name="positions"
            required
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="e.g. Sales Executive, HR Recruiter, Java Developer"
            className={inputCls}
          />
        </div>
        <Select label="Functional area" name="functionalArea" required options={FUNCTIONAL_AREAS} />
        <Field label="Preferred job locations" name="preferredLocations" placeholder="e.g. Noida, Delhi NCR, Remote" />
        <div className="sm:col-span-2">
          <Field label="LinkedIn profile (optional)" name="linkedin" type="url" placeholder="https://www.linkedin.com/in/…" />
        </div>
      </Section>

      <Section title="Resume">
        <div className="sm:col-span-2">
          <Label required>Upload your resume</Label>
          {resume ? (
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50 px-4 py-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-ink-900">
                <FileText size={18} className="shrink-0 text-maroon-500" />
                <span className="truncate">{resume.name}</span>
                <span className="shrink-0 text-ink-400">({(resume.size / 1024 / 1024).toFixed(1)} MB)</span>
              </span>
              <button type="button" onClick={clearResume} className="text-ink-500 hover:text-ink-900" aria-label="Remove file">
                <X size={18} />
              </button>
            </div>
          ) : (
            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink-100 bg-ink-50/50 px-4 py-8 text-center text-sm text-ink-500 transition hover:border-mustard-500 hover:bg-mustard-50/40">
              <Upload size={22} className="text-ink-400" />
              <span>
                <span className="font-semibold text-ink-900">Choose a file</span> · PDF or Word, up to {MAX_RESUME_MB} MB
              </span>
              <input
                ref={fileRef}
                type="file"
                name="resume"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={onResumeChange}
                className="sr-only"
              />
            </label>
          )}
          {resumeError && <p className="mt-2 text-sm text-maroon-500">{resumeError}</p>}
        </div>
        <div className="sm:col-span-2">
          <Label>Anything else we should know? (optional)</Label>
          <textarea
            name="message"
            rows={4}
            placeholder="Key skills, certifications, the kind of role or company you're targeting…"
            className={inputCls}
          />
        </div>
      </Section>

      <label className="mt-6 flex items-start gap-3 text-sm text-ink-700">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 shrink-0 accent-ink-900" />
        <span>
          I agree that Campus Success may store my details and resume, contact me about relevant openings, and share my
          profile with hiring companies for those openings.
        </span>
      </label>

      <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-500">Fields marked * are required.</p>
        <button type="submit" disabled={status === "submitting"} className="btn-primary disabled:cursor-not-allowed disabled:opacity-70">
          {status === "submitting" ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Submitting…
            </>
          ) : (
            <>
              Submit application <Send size={16} />
            </>
          )}
        </button>
      </div>

      {status === "error" && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </form>
  );
}

const inputCls =
  "mt-2 w-full rounded-xl border border-ink-100 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-mustard-500 focus:outline-none focus:ring-2 focus:ring-mustard-500/30";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-8 first-of-type:mt-0">
      <legend className="font-display text-lg font-bold text-ink-900">{title}</legend>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
      {children}
      {required && <span className="text-maroon-500"> *</span>}
    </span>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
  placeholder,
  pattern,
  title,
  inputMode,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  pattern?: string;
  title?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <label className="block">
      <Label required={required}>{label}</Label>
      <input
        type={type}
        name={name}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        pattern={pattern}
        title={title}
        inputMode={inputMode}
        className={inputCls}
      />
    </label>
  );
}

function Select({
  label,
  name,
  options,
  required,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: string[];
  required?: boolean;
  value?: string;
  onChange?: (v: string) => void;
}) {
  const controlled = value !== undefined;
  return (
    <label className="block">
      <Label required={required}>{label}</Label>
      <select
        name={name}
        required={required}
        {...(controlled ? { value, onChange: (e) => onChange?.(e.target.value) } : { defaultValue: "" })}
        className={inputCls}
      >
        <option value="" disabled>
          Select…
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
