# PCM Market Onboarding Hub

An internal, single-page wizard that captures a market's Salsify PCM onboarding
requirements and exports them as an Excel workbook (the deliverable) and an
optional JSON progress file (for resuming or handoff). Markets fill this in over
weeks, not in one sitting, so progress must survive across sessions.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS, plus CSS design tokens in `src/app/globals.css`
- `xlsx` + `file-saver` for the Excel export
- Deployed on Vercel (`vercel.json` pins the Next.js framework preset)

## Architecture

- `src/app/page.tsx` — composition root: `ResumeGate` → `WizardShell`
- `src/middleware.ts` — server-side access enforcement (see "Access and security")
- `src/app/unlock/*` — isolated unlock page served to unverified requests
- `src/app/api/verify-password/route.ts` — checks `APP_PASSWORD`, sets the session cookie
- `src/components/ResumeGate.tsx` — on load, offers to resume saved progress, start
  fresh, or import a progress file; hydrates `WizardShell` via props
- `src/components/wizard/WizardShell.tsx` — 9-step flow, dark sidebar with per-step
  completion markers, debounced auto-save, save status, and the readiness rail
- `src/components/steps/*` — one component per step
- `src/lib/types.ts` — the `MarketData` shape and all sub-types
- `src/lib/defaults.ts` — `createEmptyMarketData()` and default seed data
- `src/lib/persistence.ts` — localStorage save/load/clear, JSON import/export, relative time
- `src/lib/completion.ts` — per-step completion rules (`getStepCompletion`, `getCompletedStepCount`)
- `src/lib/excelExport.ts` — builds the 8-sheet workbook

## The 9 steps

1. Business Case · 2. Contacts & Readiness · 3. Requirements Scope · 4. Catalogs
· 5. Channels · 6. Workflows · 7. Attributes · 8. Users & Accounts · 9. Export

All steps are always clickable — a market returning after weeks can jump straight
to the section they have information for. There is no "furthest reached" lock.

## Constraints

- **NO EXTERNAL API CALLS. This is absolute.** The app makes no network requests to
  any third-party service, and no market data is ever transmitted. The only server
  endpoint is `/api/verify-password`, which receives an access code and sets a cookie
  — it never receives or returns market data. CSP `connect-src 'self'` enforces this.
- Progress persistence uses localStorage under the key `pcm-market-hub-v1`. This is
  deliberate and approved: data stays on the user's machine and is never transmitted.
  The NO EXTERNAL API CALLS rule is unchanged and absolute — localStorage is local only.
- Do not add AI or API packages.
- The base `xlsx` package does not support cell styling; status is conveyed through
  text columns in the export, never fills or fonts.

## Access and security

- Access is enforced in `src/middleware.ts`, not in a React component. A component gate
  would ship the app bundle before authenticating. Never replace middleware
  enforcement with a client-side gate.
- `APP_PASSWORD` holds the access code, in Vercel environment variables and
  `.env.local`, never in git.
- The session cookie is an unsigned presence flag with an 8 hour expiry. It is
  deliberately not cryptographic. A determined visitor can set it manually and bypass
  the code. Accepted: no market data is transmitted or stored server-side, so a
  bypass yields an empty form. Do not describe this as authentication in any
  user-facing or stakeholder text.
- `/unlock` is the only route servable to an unauthenticated request and must stay
  free of wizard imports and client-specific terminology.
- CSP `connect-src` is `'self'` only, enforcing the no-external-API rule in the browser.
- Failed attempts get a fixed 1s delay. No rate limiting — serverless functions do
  not share memory.
- To rotate the access code: update `APP_PASSWORD` in Vercel and redeploy.

## Verify

- `npm run build` must pass clean (zero TypeScript errors) before committing.
