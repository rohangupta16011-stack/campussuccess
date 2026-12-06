import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import FunnelTracker from "@/components/FunnelTracker";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://campussuccess.in"),
  title: {
    default: "Campus Success — Talent. Learning. Career Transformation.",
    template: "%s | Campus Success",
  },
  description:
    "Campus Success bridges the gap between industry, educational institutions, and aspiring professionals through recruitment, employability training, and future-ready career programs.",
  keywords: [
    "Campus Success",
    "recruitment India",
    "employability training",
    "campus to corporate",
    "HR consulting",
    "product management course",
    "AI product management",
    "HR management course",
    "placement assistance",
  ],
  authors: [{ name: "Campus Success" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://campussuccess.in",
    title: "Campus Success — Talent. Learning. Career Transformation.",
    description:
      "Recruitment, employability training, and future-ready career programs for organizations, institutions, and individuals.",
    siteName: "Campus Success",
    images: [{ url: "/logo.png", width: 500, height: 500, alt: "Campus Success" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Campus Success",
    description:
      "Talent. Learning. Career transformation. Bridging industry, institutions, and aspiring professionals.",
    images: ["/logo.png"],
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1A2B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        />
      </head>
      <body>
        {children}
        <Analytics />
        <FunnelTracker />
      </body>
    </html>
  );
}
