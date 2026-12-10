# GateOne — Fast, Secure, Verified Access

Production Next.js 15 application for enterprise visitor & gate-pass management, converted from the approved single-file prototype and **optimized for iPad landscape (1134 × 840)**.

The quick gate-pass flow, fields, and screen behaviour are preserved exactly: single progressive-reveal entry (no stepper), Emirates ID front + back vs single passport scan, per-member EID/Passport toggle, unified group + vehicle card, auto mobile validation, WhatsApp pass preview, Mark Exit, and the high-volume Visit Log.

## Stack

- **Next.js 15** (App Router) · **TypeScript** · **Tailwind CSS** · **Framer Motion**
- **Zustand** for app state (mirrors the prototype's state + actions)
- **PWA** — installable, offline app-shell, landscape-locked
- Pixel-perfect: the prototype's design system is ported verbatim into `src/app/globals.css`; Tailwind preflight is disabled so it never fights the ported styles.

## Project structure

```
src/
  app/
    layout.tsx                 Root layout · metadata · PWA · fonts
    globals.css                Ported design system + iPad/PWA additions
    page.tsx                   Route guard → /login or /dashboard
    login/page.tsx             Officer login (premium screen)
    (app)/
      layout.tsx               App shell: auth guard + TopBar + BottomNavigation + route transitions
      dashboard/page.tsx       KPIs · Quick Gate Pass · actions · recent activity
      entry/page.tsx           Quick gate-pass flow (progressive reveal)
      active/page.tsx          Mark Exit (inside visitors)
      visit-log/page.tsx       Visit Log (search, filter, infinite scroll)
  components/
    TopBar.tsx                 ┐
    BottomNavigation.tsx       │ reusable shell
    KpiCard.tsx                │ animated count-up KPI tile
    ActionCard.tsx             │
    VisitorSummaryCard.tsx     │ live entry side panel
    ScanModal.tsx              │ scan components
    entry/IdentityBlock.tsx    │ scan zones + verified ID card
    entry/MobileBlock.tsx      │ visitor forms
    entry/GroupBlock.tsx       │
    entry/VehicleBlock.tsx     │
    entry/DetailsBlock.tsx     │ visit details + group + vehicle + IssueCTA
    VisitorDrawer.tsx          │
    ExitModal.tsx              │
    PassPreview.tsx            │ WhatsApp preview + success
    ExitSuccess.tsx            │
    CountryPicker.tsx          │
    Toasts.tsx                 ┘
    GlobalOverlays.tsx         Mounts overlays app-wide
    AppBootstrap.tsx           Store init + service-worker registration
  lib/
    api.ts                     Mock API layer (localStorage-backed, simulated latency)
    seed.ts                    Demo + history generators
    mock/visitors.seed.json    Local JSON dataset
    constants.ts  format.ts  types.ts  icons.tsx
  store/useStore.ts            Zustand store (all entry/exit/log actions)
public/
  manifest.webmanifest  sw.js  logo.png  icons/*
next.config.ts  vercel.json  tailwind.config.ts  tsconfig.json  postcss.config.mjs
```

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000  (hot reload)
```

Production build / serve:

```bash
npm run build
npm run start        # serves the optimized build
```

> The service worker registers only in production (`npm run start` or on Vercel), so dev reloads stay clean.

### iPad testing tips

- Open in **Safari on iPad in landscape**. The layout targets 1134 × 840 with 40px horizontal safe padding and never scrolls horizontally.
- Add to Home Screen to install as a PWA (standalone, landscape, safe-area aware).
- Demo login: pick any officer, enter **any 4+ digit PIN**, choose a gate/shift, then **Start Secure Shift** (or use Face ID / Fingerprint).

## Mock data / API

There is no backend. `src/lib/api.ts` seeds `src/lib/mock/visitors.seed.json` (plus generated history) into `localStorage` on first run and simulates network latency for the "Checking database…" states. To go live, replace the functions in `api.ts` with real `fetch` calls — the components and store don't change.

## Deep linking

Every screen is a real route (`/dashboard`, `/entry`, `/active`, `/visit-log`, `/login`). Deep links work and are SSR-guarded: hitting an app route while logged out redirects to `/login`.

## Deploy to Vercel

**Option A — Dashboard (Git):**

1. Push this folder to a GitHub/GitLab/Bitbucket repo.
2. In Vercel → **Add New… → Project** → import the repo.
3. Framework preset auto-detects **Next.js**. No env vars are required.
4. Click **Deploy**. `vercel.json` already sets the build/install commands and the PWA headers (`sw.js` no-cache + `Service-Worker-Allowed`, immutable icon caching, manifest content-type).

**Option B — Vercel CLI:**

```bash
npm i -g vercel
vercel            # first run: links/creates the project (accept defaults)
vercel --prod     # promote to production
```

After deploy, open the production URL on iPad Safari and **Add to Home Screen** to install.

## Notes

- Sessions are in-memory (matching the prototype): a hard refresh returns to the login screen.
- `next.config.ts` uses `images.unoptimized` because the UI is a fully client-rendered SPA; no remote image optimization is needed.
