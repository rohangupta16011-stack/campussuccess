import type { Metadata } from "next";
import AdminNav from "./AdminNav";

// Everything under /admin is protected by middleware.ts (HTTP Basic Auth).
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink-50">
      <header className="border-b border-ink-100 bg-white">
        <div className="container flex max-w-6xl flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-lg font-bold text-ink-900">
            Campus Success <span className="font-sans text-sm font-semibold text-maroon-500">Admin</span>
          </p>
          <AdminNav />
        </div>
      </header>
      <main className="container max-w-6xl py-8">{children}</main>
    </div>
  );
}
