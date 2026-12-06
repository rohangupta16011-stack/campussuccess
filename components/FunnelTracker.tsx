"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

// Records the website funnel: visit → saw Services/Courses → saw contact form → started form.
// (Lead submission is tracked in Contact.tsx; WhatsApp / email / phone clicks are tracked here.)
export default function FunnelTracker() {
  useEffect(() => {
    if (window.location.pathname.startsWith("/admin")) return;

    track("page_view");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).id;
          if (id === "services" || id === "courses") track("view_offerings");
          if (id === "contact") track("view_contact");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.25 }
    );
    for (const id of ["services", "courses", "contact"]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("#contact form") && t.matches("input, select, textarea")) track("form_start");
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest("a");
      const href = a?.getAttribute("href") || "";
      if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)/.test(href)) track("whatsapp_click");
      else if (href.startsWith("mailto:")) track("email_click");
      else if (href.startsWith("tel:")) track("phone_click");
    };

    document.addEventListener("focusin", onFocus);
    document.addEventListener("click", onClick, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
