# Campus Success — campussuccess.in

A modern, single-page marketing site for **Campus Success**, built with Next.js 14 (App Router), TypeScript, and Tailwind CSS.

## Run locally

```bash
cd "website"
npm install
npm run dev
```

Open http://localhost:3000

## Project structure

```
website/
├── app/
│   ├── layout.tsx        # Root layout, fonts, SEO metadata
│   ├── page.tsx          # Single long-scroll home page
│   └── globals.css       # Tailwind + custom utility classes
├── components/
│   ├── Navbar.tsx
│   ├── Hero.tsx
│   ├── TrustStrip.tsx
│   ├── Services.tsx      # 3 pillars: Corporate / Institutions / Individuals
│   ├── Courses.tsx
│   ├── WhyUs.tsx
│   ├── Founder.tsx       # Anikita Gupta bio
│   ├── Industries.tsx
│   ├── Contact.tsx       # Web3Forms-powered contact form
│   ├── Footer.tsx
│   └── WhatsAppFAB.tsx   # Floating WhatsApp CTA
├── public/
│   └── logo.png
├── tailwind.config.ts    # Brand palette: navy/mustard/maroon
└── ...
```

## Before going live — checklist

1. **Contact form (Web3Forms)**: free, no backend.
   - Get an access key at https://web3forms.com/
   - Open `components/Contact.tsx` and replace `YOUR_WEB3FORMS_ACCESS_KEY` with the key.
2. **WhatsApp number**: Open `components/WhatsAppFAB.tsx` and set `WHATSAPP_NUMBER` (country code + number, no `+`).
3. **Contact details**: search the codebase for `hello@campussuccess.in`, `+91 00000 00000`, and the LinkedIn `#` placeholder, and replace.
4. **LinkedIn URLs**: `components/Founder.tsx` and `components/Footer.tsx` use `#` placeholders.
5. **Favicon / OG image**: currently uses `/public/logo.png` — replace with a square favicon and an OG image if desired.

## Admin dashboard (funnel + leads) and analytics

- `/admin`: full funnel, from visit to converted client, with sources, devices and daily trend (`app/admin/page.tsx`).
- `/admin/leads`: every enquiry with a status (New → Contacted → Qualified → Converted / Lost) and notes.
- Both are password protected by `middleware.ts`. Data lives in the Google Sheet via `apps-script/Code.gs`.
- Website funnel events come from `components/FunnelTracker.tsx` + `lib/track.ts` (Sheet tab "Events").
- Vercel Web Analytics (`<Analytics />` in `app/layout.tsx`).

Setup steps: [apps-script/README.md](apps-script/README.md).

## Deploy

This is a stock Next.js app — deploy to Vercel in two clicks:

```bash
npx vercel
```

…or any Node host (Netlify, Render, Hostinger Node, etc).

For static export (cheaper hosting): add `output: 'export'` to `next.config.mjs` and run `npm run build`. The contact form will still work — it submits directly to Web3Forms from the browser.

## Brand palette

| Token         | Hex       | Usage                       |
| ------------- | --------- | --------------------------- |
| `ink-900`     | `#0B1A2B` | Primary text, dark sections |
| `mustard-500` | `#E5B83A` | Accent, CTAs, highlights    |
| `maroon-500` | `#8B2E1F` | Detail accents              |
| `ink-50`      | `#F4F6FA` | Soft backgrounds            |
