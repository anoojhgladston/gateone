# GateOne Mobile Application — Claude Code Build Plan

This is a phased runbook for building the GateOne Mobile Security Application inside the existing `gateone` repo, using Claude Code. Each phase lists what gets built, which files are touched, and a ready-to-paste prompt for the Claude Code CLI. Run phases in order, in the same terminal session, inside the project root (`files/gateone`).

## 0. Grounding: what's already in the repo

Confirmed from the current codebase — reference this so Claude Code reuses real logic instead of inventing new patterns:

- **Stack**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion, Zustand, no real backend — `src/lib/api.ts` is a mock layer backed by `localStorage`.
- **Existing iPad routes**: `src/app/page.tsx` (guard), `src/app/login/page.tsx`, `src/app/(app)/{dashboard,entry,active,visit-log}/page.tsx`, shared shell in `src/app/(app)/layout.tsx`.
- **Existing iPad components**: `src/components/*` and `src/components/entry/{IdentityBlock,MobileBlock,GroupBlock,VehicleBlock,DetailsBlock}.tsx`.
- **Existing shared logic worth reusing as-is**: `src/lib/types.ts` (`Visitor`, `GroupMember`, `Vehicle`, `EntryData`, `IdType`), `src/lib/api.ts` (`api.lookupMobile` already returns `alreadyInside`/`previous` — this is the "Previous visitor found" logic), `src/lib/constants.ts` (`SEC_FLAGS` blacklist/watchlist map, `DEPARTMENTS`, `OFFICERS`, `COUNTRIES`), `src/lib/format.ts`, `src/store/useStore.ts`.

**Hard rule for every phase below**: never edit, move, or rename anything currently inside `src/app/(app)`, `src/app/login`, `src/app/page.tsx`, `src/app/layout.tsx`, `src/components/`, `src/lib/`, or `src/store/`. Everything new is additive, in new folders/files.

## 1. Safety net: branch + guardrail file

**Goal**: isolate the work and give Claude Code a standing instruction it reloads every session.

**Creates**: a git branch, `CLAUDE.md` at project root (new file — doesn't touch anything existing).

**Prompt to paste into Claude Code:**
```
Create a new git branch called "mobile-app" from the current branch and switch to it.

Then create a file CLAUDE.md at the project root with these standing rules for this project:
- Never modify, move, rename, or delete any file currently inside src/app/(app), src/app/login,
  src/app/page.tsx, src/app/layout.tsx, src/components/, src/lib/, or src/store/. These belong to
  the production iPad application and are read-only from now on.
- Any new mobile-application code goes under src/app/mobile/ (routes), src/mobile/ (components,
  flows, layouts, services, assets) and src/shared/ (api, models, services, utils).
- src/shared/* may import FROM src/lib/* and src/store/useStore.ts (read-only imports), but nothing
  in src/lib/, src/store/, src/components/, or src/app/(app) may import from src/mobile/ or
  src/shared/ back — keep the dependency direction one-way: mobile -> shared -> existing lib.
- Before writing any file, check whether the target path is inside the protected list above; if so,
  stop and ask instead of writing.

Confirm the branch was created and the file was written, then show me a git status.
```

## 2. Non-destructive shared layer

**Goal**: create `src/shared/` as thin, additive wrappers around the existing `lib/` modules — no duplication, no edits to the originals.

**Creates**: `src/shared/models/*.ts`, `src/shared/api/*.ts`, `src/shared/utils/*.ts`, `src/shared/services/directory.ts` (new department→host mapping, since none exists yet).

**Prompt:**
```
Create src/shared/ with this structure, re-exporting from the existing (untouched) src/lib and
src/store modules rather than duplicating logic:

src/shared/
  models/
    visitor.ts       -> re-export Visitor, GroupMember, Vehicle, EntryData, IdType from src/lib/types.ts
    common.ts        -> re-export CountryCode, Officer, Toast, VisitLogFilter from src/lib/types.ts
  api/
    index.ts         -> re-export the `api` object from src/lib/api.ts as `sharedApi`
  utils/
    format.ts         -> re-export normPhone, formatExpiry, nowStr from src/lib/format.ts
    constants.ts      -> re-export DEPARTMENTS, OFFICERS, COUNTRIES, SEC_FLAGS from src/lib/constants.ts
  services/
    directory.ts      -> NEW file. Build a HOST_DIRECTORY: Record<string, {name: string}[]> mapping
                         each entry in DEPARTMENTS to a subset of OFFICERS (distribute the existing
                         OFFICERS list across departments so every department has 2-4 hosts).
                         Export a function getHostsForDepartment(department: string) that returns
                         the host list for autocomplete use, plus getAllDepartments().

Do not edit src/lib/*, src/store/*, or any file under src/app/(app) or src/components. Only create
new files under src/shared/. After creating them, run `npm run build` and fix any TypeScript errors
that come from the new shared/ files only.
```

## 3. Mobile app shell + routing scaffold

**Goal**: stand up the mobile route tree and shell layout (bottom-safe-area, one-handed reach, status bar) without touching the iPad shell.

**Creates**: `src/app/mobile/layout.tsx`, `src/app/mobile/page.tsx` (home), `src/mobile/layouts/MobileShell.tsx`, `src/mobile/components/`, design tokens in `src/mobile/assets/tokens.css`.

**Prompt:**
```
Scaffold the mobile application shell as a new, separate route tree. Do not touch src/app/(app) or
src/app/layout.tsx.

Create:
- src/app/mobile/layout.tsx — a new root layout for everything under /mobile. It should NOT reuse
  the iPad TopBar/BottomNavigation. Import a new MobileShell component instead.
- src/mobile/layouts/MobileShell.tsx — mobile app chrome: safe-area padding, large single-column
  layout, sticky bottom zone reserved for primary actions (thumb reach), minimal top bar with just
  a title + officer/gate indicator.
- src/mobile/assets/tokens.css — design tokens for the mobile app only (imported by the mobile
  layout, not the global iPad globals.css): larger base font size (16-18px minimum for outdoor
  readability), touch target minimum 48x48px, high-contrast color tokens, soft shadow tokens.
  Import this file only from src/app/mobile/layout.tsx.
- src/app/mobile/page.tsx — placeholder home page for now, just renders inside MobileShell.

Use Tailwind + Framer Motion (already dependencies) for consistency with the rest of the project,
but keep mobile-specific tokens isolated in src/mobile/assets/tokens.css so iPad styling in
src/app/globals.css is completely unaffected.

Verify `npm run dev` starts cleanly and /mobile renders without any console errors, and that
/dashboard (iPad) still renders exactly as before.
```

## 4. Application switcher

**Goal**: a way to preview both experiences without touching either app's internal routing or root guard.

**Creates**: brand-new route `src/app/switch/page.tsx`. Existing `src/app/page.tsx` (iPad's own login/dashboard guard) stays untouched — `/switch` is simply a new, additional entry point.

**Prompt:**
```
Create a new page at src/app/switch/page.tsx (new file, do not modify src/app/page.tsx). This is a
simple application switcher for previewing both experiences during development:

- Two large equally-sized cards: "iPad Application" (links to /dashboard) and "Mobile Application"
  (links to /mobile).
- Each card shows a short description and a "Launch" button.
- No auth logic, no state changes to either app — this page purely navigates.

This page is additive only. It must not change the behavior of src/app/page.tsx, the iPad login
redirect, or any existing route. Confirm by testing that visiting /dashboard and /login directly
still behaves exactly as before.
```

## 5. Mobile home screen — three equal entry methods

**Goal**: the home screen with three co-equal cards, no visual priority differences.

**Creates**: `src/mobile/components/EntryMethodCard.tsx`, updates `src/app/mobile/page.tsx` (a file you created in phase 3 — fine to edit, it's new).

**Prompt:**
```
Build the mobile home screen at src/app/mobile/page.tsx using a new reusable
src/mobile/components/EntryMethodCard.tsx component.

Three cards, identical size/weight/visual treatment (same elevation, same typography scale, same
padding) — none should look more prominent than the others:

1. PRE-APPROVED ENTRY — subtitle "Scan approved visitor pass" — primary action button "Scan QR"
   -> links to /mobile/pre-approved
2. DIRECT ENTRY — subtitle "Register walk-in visitor" — primary action button "Start Entry"
   -> links to /mobile/direct-entry
3. SELF CHECK-IN VERIFICATION — subtitle "Verify visitor self-registration" — primary action button
   "Verify QR" -> links to /mobile/self-checkin/verify

Layout: single column, stacked vertically (mobile-first, one-handed reach), large tap targets
(minimum 48px), generous spacing, soft shadows, following the design tokens from
src/mobile/assets/tokens.css. Style should be inspired by Envoy/Proxyclick/Linear — clean,
enterprise, minimal — not the iPad app's visual style file (do not import src/app/globals.css here).
```

## 6. Direct Entry flow — Step 1 (Contact Details)

**Goal**: reuse `sharedApi.lookupMobile` (existing "previous visitor found" logic) in a single-field, auto-advancing mobile step.

**Creates**: `src/app/mobile/direct-entry/page.tsx`, `src/mobile/flows/directEntry/useDirectEntryFlow.ts` (step-state hook), `src/mobile/flows/directEntry/Step1Contact.tsx`.

**Prompt:**
```
Build Step 1 of the mobile Direct Entry flow.

Create src/mobile/flows/directEntry/useDirectEntryFlow.ts: a hook holding step index (1-5), the
in-progress EntryData-shaped draft, and next()/back() controls. Persist draft to localStorage on
every change (key: "mobile_direct_entry_draft") for draft recovery (phase 12).

Create src/mobile/flows/directEntry/Step1Contact.tsx:
- Fields: country code (reuse COUNTRIES from src/shared/utils/constants.ts) + mobile number.
- On a valid, complete mobile number, automatically call sharedApi.lookupMobile (from
  src/shared/api/index.ts) — do not wait for a manual submit button.
- If a `previous` visitor is returned: show a "Previous visitor found" card with visitor name,
  a computed count of prior visits for that phone number, and last host (derive from the visitor
  record's `employee` field already in the Visitor model). Show a "Reuse Previous Details" button —
  selecting it pre-fills the draft from that visitor record and auto-advances to Step 2.
- If no previous visitor: auto-advance to Step 2 as soon as the number validates.
- If sharedApi.lookupMobile returns a blacklist/watchlist flag, show a blocking security alert
  instead of advancing (do not auto-continue past a flagged number).

Wire src/app/mobile/direct-entry/page.tsx to render the flow via the hook, inside MobileShell, with
a persistent header showing "Step 1 of 5" and an estimated-time-remaining label (start at ~45s,
tune later). Include a progress bar and a disabled/hidden Back button on step 1.
```

## 7. Direct Entry flow — Step 2 (Identity, camera-only OCR)

**Goal**: tab-based Passport/Emirates ID selection, camera capture only, auto-OCR, auto-advance.

**Creates**: `src/mobile/flows/directEntry/Step2Identity.tsx`, `src/mobile/services/ocr.ts` (wraps whatever OCR approach the iPad app already uses in `IdentityBlock.tsx` — inspect it first).

**Prompt:**
```
Before writing code, read src/components/entry/IdentityBlock.tsx to see exactly how the iPad app
currently handles ID scanning/OCR simulation (front/back scan states, `scanned` flags, extracted
fields). Do not modify that file — only read it as reference.

Create src/mobile/services/ocr.ts: extract the same OCR simulation approach used by IdentityBlock
into a reusable function `scanIdentityDocument(type: "passport" | "eid", imageData: string)` that
returns { name, nationality, gender, dob, idNumber, expiry }. If IdentityBlock's OCR is mocked/
simulated, keep it simulated here too — do not add a real OCR vendor without being asked.

Create src/mobile/flows/directEntry/Step2Identity.tsx:
- Two tabs: "Passport" | "Emirates ID" (not a dropdown, not radio buttons — tab control).
- One of the two is mandatory; no third option.
- Only a camera capture control is shown — no file upload input anywhere on this screen.
- On capture, call scanIdentityDocument, show a brief "Verifying…" state, then display the
  extracted fields (full name, nationality, gender, DOB, ID number, expiry) in an editable
  confirmation card.
- A "Confirm" tap (or auto-confirm if you want zero-tap — ask for confirmation either way since
  OCR can misread) auto-advances to Step 3 and writes the fields into the flow draft.
```

## 8. Direct Entry flow — Step 3 (Visit Details + Attendees, merged)

**Goal**: department-gated searchable host autocomplete (no native `<select>`), plus card-based additional-visitors list.

**Creates**: `src/mobile/flows/directEntry/Step3VisitAndAttendees.tsx`, `src/mobile/components/SearchableAutocomplete.tsx`, `src/mobile/components/AttendeeCard.tsx`.

**Prompt:**
```
Create src/mobile/components/SearchableAutocomplete.tsx: a generic type-to-filter combobox
(text input + filtered list below it, keyboard/touch friendly, no native <select> element).

Create src/mobile/flows/directEntry/Step3VisitAndAttendees.tsx, merging visit details and
additional visitors into one screen:

Section 1 — Visit Details:
- Department field first, using SearchableAutocomplete over
  getAllDepartments() from src/shared/services/directory.ts.
- Host field, disabled until a department is chosen. Once chosen, use SearchableAutocomplete
  filtered to getHostsForDepartment(department).
- Purpose (short text) and Expected duration (quick-select chips: 15min/30min/1hr/2hr+/custom).

Section 2 — Additional Visitors:
- Show "Primary Visitor" summary (name from Step 2) read-only at the top.
- "Add Visitor" button opens a lightweight inline form (reuse Step 2's identity capture pattern
  for each additional visitor) and appends a src/mobile/components/AttendeeCard.tsx card showing
  visitor name, an identity-verified badge, Edit, and Delete. No accordions — cards stack in a
  plain vertical list.
- Default empty state text: "No additional visitors".

Auto-advance to Step 4 once Department, Host, and Purpose are all filled (duration can have a
sensible default so it doesn't block progression).
```

## 9. Direct Entry flow — Step 4 (Vehicle) and Step 5 (Review + Submit)

**Goal**: optional multi-vehicle capture with plate OCR, then a read-only premium review screen.

**Creates**: `src/mobile/flows/directEntry/Step4Vehicle.tsx`, `src/mobile/flows/directEntry/Step5Review.tsx`, extends `src/mobile/services/ocr.ts` with a plate-scan function.

**Prompt:**
```
Read src/components/entry/VehicleBlock.tsx first for the existing plate-handling pattern (reference
only, do not modify).

Add scanVehiclePlate(imageData: string) to src/mobile/services/ocr.ts, returning a plate string,
following the same simulated-OCR approach as scanIdentityDocument.

Create src/mobile/flows/directEntry/Step4Vehicle.tsx:
- "Is a vehicle entering?" Yes/No toggle (large, tap-friendly, not a checkbox).
- If Yes: a form with plate number (with a camera-scan button that calls scanVehiclePlate and
  auto-populates the field), country, make/model, color. No vehicle-type field.
- Support adding multiple vehicles; each becomes a card, e.g. "KL07XX1111 · Toyota Land Cruiser ·
  Black" with Edit and Delete. If No, skip straight to Step 5.

Create src/mobile/flows/directEntry/Step5Review.tsx:
- Grouped read-only summary: Personal Details (✓ Identity verified), Visit Details (✓ Department,
  ✓ Host, ✓ Purpose), Visitors (count), Vehicles (count), Entry Details (date, time — use
  src/shared/utils/format.ts's nowStr).
- Each group has an Edit affordance that jumps back to the relevant step without losing later-step
  data already filled.
- A single large "Submit" action that calls sharedApi (persist/issue-pass functions already in
  src/lib/api.ts — reuse them, do not reimplement) to create the Visitor record and generate a pass,
  then clears the localStorage draft and navigates to a success/pass screen.

Make sure the whole 5-step flow (Steps 1-5) shows a consistent progress bar, a step counter
("Step X of 5"), a rough estimated-time-remaining label that decreases as steps complete, and a
Back button on every step except Step 1. There must be no manual "Next" button anywhere — every
transition is automatic once that step's mandatory fields are satisfied, except deliberate
confirmation moments (OCR confirm, final Submit).
```

## 10. Pre-Approved Entry flow (fast QR verification)

**Goal**: sub-10-second scan → verify → allow/deny.

**Creates**: `src/app/mobile/pre-approved/page.tsx`, `src/mobile/flows/preApproved/VerificationScreen.tsx`.

**Prompt:**
```
Create the Pre-Approved Entry flow:

src/app/mobile/pre-approved/page.tsx — opens straight into a QR scan view (reuse/extend the
scanning UI pattern from src/components/ScanModal.tsx as reference only, don't modify it).

On successful scan, look up the visitor/pass by QR payload via sharedApi (extend
src/shared/api/index.ts with a thin lookupByPassId wrapper if src/lib/api.ts doesn't already expose
one — check first) and render src/mobile/flows/preApproved/VerificationScreen.tsx showing: visitor
photo, name, company, host, department, purpose, additional visitors, vehicle info, and visit
validity window.

Two large, equally-sized action buttons pinned at the bottom: "Deny Entry" and "Allow Entry". Both
must be reachable one-handed and require only a single tap (add a brief confirm-tap only for Deny,
to prevent accidental denials). Also run the same watchlist/blacklist/overstay checks used elsewhere
(SEC_FLAGS from src/shared/utils/constants.ts) and surface a security alert banner if the visitor is
flagged, before allowing entry.

Keep this screen visually and interaction-wise as lightweight as possible — this path is optimized
for under-10-second completion.
```

## 11. Self Check-In flow + public Visitor Self-Registration QR

**Goal**: two related but distinct experiences — (a) security staff verifying a self-registered visitor, and (b) the public, unauthenticated web registration form visitors fill out on their own phones.

**Creates**: `src/app/mobile/self-checkin/verify/page.tsx` (staff-facing), `src/app/register/page.tsx` (new **public**, unauthenticated route — outside `/mobile` since visitors use their own phones, not the officer's device), `src/mobile/flows/selfRegistration/*` (steps reusing Step2Identity/Step3/Step4 patterns from Direct Entry), `src/mobile/components/DigitalPass.tsx`.

**Prompt:**
```
Build two things:

1. Public self-registration, at src/app/register/page.tsx — a NEW top-level route (not under
   /mobile, since this is opened by visitors scanning a lobby QR code on their own phones, with no
   officer auth). Multi-step flow, reusing the same step components/patterns already built for
   Direct Entry where possible (mobile number, Passport/EID tab selection + camera OCR, visit
   details, additional visitors, vehicle details), ending in a Review step and then QR pass
   generation. Put the step components under src/mobile/flows/selfRegistration/, sharing the
   underlying identity/vehicle OCR services from src/mobile/services/ocr.ts rather than duplicating
   them.

   After successful submission, create src/mobile/components/DigitalPass.tsx: a premium pass card
   showing QR code, visitor name, company, host, department, validity window, and pass number, with
   Download, Share, and WhatsApp actions (WhatsApp share pattern already exists in
   src/components/PassPreview.tsx — read it for reference, reuse the same share mechanism, don't
   modify the original file).

   Immediately after identity verification in this flow, prompt "Capture visitor photo?" and store
   it against the visitor record (reuse the photo storage field already in the Visitor model:
   visitorPhotoData) for security verification, audit history, and visitor records.

2. Staff-facing verification at src/app/mobile/self-checkin/verify/page.tsx — an officer scans the
   QR pass generated in step 1, and sees the same VerificationScreen-style approve/deny UI built in
   phase 10 (reuse src/mobile/flows/preApproved/VerificationScreen.tsx if the data shape matches, or
   factor a shared component if not) before granting entry.

Run watchlist, blacklist, previous-violation, and overstay checks (via SEC_FLAGS and existing
Visitor history in sharedApi) at both submission time and verification time, surfacing clear
security alerts when triggered.
```

## 12. Offline support + draft recovery

**Goal**: host/department directory, QR validation cache, drafts, and recent visitor history all usable with no network.

**Creates**: `src/mobile/services/offlineCache.ts`, resume-prompt UI wired into the Direct Entry and Self Registration flows.

**Prompt:**
```
Create src/mobile/services/offlineCache.ts. Since this app has no real backend (src/lib/api.ts is
already localStorage-backed), implement:
- cacheDirectory(): snapshot DEPARTMENTS + HOST_DIRECTORY (from src/shared/services/directory.ts)
  into localStorage on app load, and read from that cache when offline (use navigator.onLine).
- cacheQrValidation(passId, result): cache recent QR verification results for offline re-display.
- Recent visitor history: reuse sharedApi's existing visitor list (already persisted) rather than a
  new store.

Wire draft recovery into both src/mobile/flows/directEntry/useDirectEntryFlow.ts and the equivalent
self-registration flow hook: on mount, check localStorage for an interrupted draft (saved but never
submitted). If found, show a dialog: "Resume previous registration?" with the draft's visitor name
(if known by that point) and elapsed time since last update, with "Resume" (restores step + data)
and "Discard" (clears the draft and starts fresh) actions.
```

## 13. Status states + visual polish pass

**Goal**: consistent status colors across the mobile app, and a final design QA pass against the "avoid" list.

**Creates**: `src/mobile/components/StatusBadge.tsx`; edits only files created in prior phases (never touches iPad files).

**Prompt:**
```
Create src/mobile/components/StatusBadge.tsx implementing these states consistently everywhere a
visitor/pass status is shown in the mobile app: Green = Approved, Blue = Checked In, Amber =
Pending, Red = Rejected, Orange = Expired.

Then do a design QA pass across every screen under src/app/mobile/, src/app/register/, and
src/mobile/: confirm there are no native <select> dropdowns, no accordions, no forms requiring more
than one screen's worth of scrolling, no destructive action reachable in a single accidental tap,
and every primary action is at least 48x48px and reachable in the lower two-thirds of the screen for
one-handed use. Increase base font sizes / contrast anywhere text looks too small for outdoor
daylight readability. Do not touch anything under src/app/(app), src/components/, src/lib/, or
src/store/ during this pass.
```

## 14. Verification

**Goal**: confirm the iPad app is provably untouched and the mobile app works end to end.

**Prompt:**
```
Run these checks and report results:
1. `git diff main --stat -- src/app/(app) src/app/login src/app/page.tsx src/app/layout.tsx
   src/components src/lib src/store` — this must show NO changes at all versus the branch start
   point. If anything shows up, stop and flag it instead of proceeding.
2. `npm run build` — must succeed with no type errors.
3. Manually walk through: /switch -> iPad Application -> confirm /dashboard, /entry, /active,
   /visit-log all behave exactly as before.
4. Manually walk through: /switch -> Mobile Application -> home screen shows three equal-weight
   cards -> Direct Entry (all 5 steps, auto-advance, previous-visitor reuse, OCR mock, vehicle
   cards, review+submit) -> Pre-Approved Entry (scan -> verify -> allow/deny) -> Self Check-In
   (/register public flow -> QR pass -> /mobile/self-checkin/verify).
5. Confirm offline: throttle/disable network in devtools, confirm department/host directory and
   recent visitor history still load from cache, and an interrupted draft prompts "Resume previous
   registration?" on return.

Summarize pass/fail for each item.
```

---

### Notes on how this maps to your suggested architecture

Your spec's `src/ipad/` is, in this actual codebase, the existing `src/app/(app)/`, `src/components/`, `src/lib/`, and `src/store/` — those are **not renamed or moved**, only referenced read-only, since Next.js's App Router requires routes to live under `src/app/`, and moving existing files would violate "completely untouched." `src/mobile/` and `src/shared/` are created exactly as suggested, with mobile *routes* living under `src/app/mobile/` (a Next.js requirement) while mobile *components/flows/layouts/services/assets* live under `src/mobile/` as specified. `src/shared/` only ever imports from the existing `lib/`/`store/` — never the reverse — so the dependency arrow stays one-way and the iPad app can't be broken by mobile work.
