# GateOne — project rules

## Protected: the iPad application (production, do not touch)

The following are the existing, production iPad application and are **read-only**:

- `src/app/(app)/**`
- `src/app/login/**`
- `src/app/page.tsx`
- `src/app/layout.tsx`
- `src/components/**`
- `src/lib/**`
- `src/store/**`
- `src/app/globals.css`

Never modify, move, rename, or delete anything in the list above. New work only reads from it.

## Where new (mobile) work goes

- `src/app/mobile/**`, `src/app/switch/**`, `src/app/register/**` — new routes
- `src/mobile/**` — mobile components, flows, layouts, services, assets
- `src/shared/**` — additive wrappers around `src/lib/*` / `src/store/*` for reuse by mobile code

Dependency direction is one-way: `mobile -> shared -> lib/store` (existing). Nothing in the
protected list may import from `src/mobile` or `src/shared`.

## Data model note

`src/lib/types.ts` (protected) defines the canonical `Visitor` record shared with the iPad app's
Active/Visit Log. Mobile-only extras that don't fit that schema (multi-vehicle detail beyond a
single plate, mobile pass status like Pending/Rejected, expected duration, etc.) are kept in a
parallel metadata store — `src/shared/services/mobileMeta.ts` — keyed by `passId`, rather than by
extending the protected `Visitor` type.
