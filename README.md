# No2Q for Barber — Landing Page

A premium, animated marketing site built to convince barbershop owners to
download the No2Q app.

## Tech stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4 (via `@tailwindcss/vite`, no separate config file needed)
- Framer Motion (all scroll reveals, hover states, counters, accordion)
- Lucide Icons

## Getting started

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
npm run preview   # preview the production build
```

## Structure

```
src/
  assets/logo.png        — your uploaded No2Q logo (used in navbar, hero
                            phone mockup, download CTA, and footer)
  lib/
    ui.tsx                — shared SectionHeading/Eyebrow + motion variants
    TicketCard.tsx        — signature "queue ticket" card used across
                            Features / Testimonials
  hooks/useCounter.ts     — animated count-up hook for the stats section
  components/
    Navbar, Hero, LogoMarquee, Features, HowItWorks, Benefits,
    Screenshots, Statistics, Testimonials, WhyChoose, FAQ,
    DownloadCTA, Newsletter, Footer, PhoneMockup,
    BackgroundFX (glowing blobs + grid), FX.tsx (cursor glow,
    scroll progress bar, back-to-top button)
```

## Design notes

- **Signature element**: the `TicketCard` — every feature/testimonial card
  is shaped like a punched queue ticket stub (notches + dashed perforation),
  a direct visual callback to the physical paper tokens barbershops already
  use, just digitized.
- **Palette**: near-black ink background (`#05070d`) with the brief's
  primary/accent/accent-2 (`#0F172A` / `#3B82F6` / `#06B6D4`), plus a small
  amber accent (`#F5B700`) reserved for ratings/token highlights — a nod to
  real paper ticket stock.
- **Type**: Space Grotesk for display headlines, Inter for body copy,
  JetBrains Mono for token numbers and data (stats, "TOKEN № 01" labels).
- Update the Google Play link in `DownloadCTA.tsx` (currently a
  placeholder `YOUR_APP_PACKAGE`) once the app is live.
- Respects `prefers-reduced-motion`.
