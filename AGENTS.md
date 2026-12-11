# GateOne — project rules

## Protected: the iPad application (production, do not touch)

The following are the existing, production iPad application and are **read-only**:

- `src/app/(app)/**`
- `src/app/login/**`
- `src/components/**`
- `src/lib/**`
- `src/store/**`

Never modify, move, rename, or delete anything in the list above. New work only reads from it.

### Shell files — change only for cross-application concerns

- `src/app/page.tsx` — the GateOne landing screen (route `/`). The iPad app's auth
  guard now lives in `src/app/ipad/page.tsx`, which hands off to `/login` or
  `/dashboard`. The iPad app's own routes (`/login`, `/dashboard`, `/entry`,
  `/active`, `/visit-log`) are unchanged and must stay where they are: installed
  PWA shortcuts, service-worker scope and saved sessions depend on them.
- `src/app/layout.tsx` — imports the shared design tokens before `globals.css`.
- `src/app/globals.css` — the iPad design system. Its `:root` block now maps the
  historical token names (`--coral`, `--moss`, `--sh-1` …) onto the shared
  `--go-*` tokens. Do not reintroduce a literal brand hex here, and do not
  rename the historical tokens: ~1,500 lines of component CSS depend on them.

## Design foundations — one source of truth

`src/shared/design-tokens/tokens.css` defines colour, typography, elevation,
motion and shape for all three applications. iPad, mobile and the web admin all
resolve their own token names to it. Change a brand value there, never in an
application stylesheet.

Radius is deliberately two scales — `--go-r-tablet-*` and `--go-r-phone-*` —
because a 28px card reads as premium on a tablet and bloated on a phone. Keep
them named by platform; they previously disagreed silently behind the same name.

## Where new (mobile) work goes

- `src/app/mobile/**`, `src/app/register/**` — new routes
- `src/mobile/**` — mobile components, flows, layouts, services, assets
- `src/shared/**` — additive wrappers around `src/lib/*` / `src/store/*` for reuse by mobile code

Dependency direction is one-way: `mobile -> shared -> lib/store` (existing). Nothing in the
protected list may import code from `src/mobile` or `src/shared`. The single exception is the
stylesheet import of `src/shared/design-tokens/tokens.css` in `src/app/layout.tsx`.

## Static applications

The web admin is `legacy-html/Web.html`, a self-contained HTML application served at `/web`.
`scripts/sync-static-apps.mjs` publishes it and the shared tokens into `/public` on `predev`
and `prebuild`, so the served copies cannot drift. Edit the source in `legacy-html/`, never
the generated copies under `public/`.

## Data model note

`src/lib/types.ts` (protected) defines the canonical `Visitor` record shared with the iPad app's
Active/Visit Log. Mobile-only extras that don't fit that schema (multi-vehicle detail beyond a
single plate, mobile pass status like Pending/Rejected, expected duration, etc.) are kept in a
parallel metadata store — `src/shared/services/mobileMeta.ts` — keyed by `passId`, rather than by
extending the protected `Visitor` type.
