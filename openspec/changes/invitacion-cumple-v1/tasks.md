# Tasks: invitacion-cumple-v1

**Change:** `invitacion-cumple-v1`
**Date:** 2026-12-23
**Design:** `design.md` · **Spec:** `spec.md`

## Review Workload Forecast

- Estimated authored changed lines: **~2,300–2,700** (app code, styles, tests, docs; excludes generated/lock files).
- Chained PRs recommended: **Yes** (exceeds 800-line review budget).
- 800-line budget risk: **High**.
- Decision needed before apply: **No** — session delivery strategy is `auto-forecast` → auto-chain; chain strategy defaulted to `stacked-to-main` (no remote configured yet, PRs deferred to human decision).
- Planned slices (~≤800 authored lines each):
  1. **Foundation**: scaffold + data model + seed/theme + helpers + repo + unit tests.
  2. **Invitation view**: sections, styling, invite unit/e2e tests.
  3. **Configuration view + docs**: form, validation UI, export/import, e2e, README.

## Tasks

- [x] **T1 — Scaffold** (R-INV-01, R-INV-17, non-functional): Vite + React + TS project, package.json, tsconfig, vite/vitest/playwright configs, index.html (lang es, fonts, meta), vercel.json, .env.example, .gitignore, base CSS, placeholder assets. Verify: `pnpm install`, `pnpm build`.
- [x] **T2 — Data model, seed, themes** (spec §2, R-DATA-01, §6): `types/invitation.ts`, `data/seed.ts`, `data/themePresets.ts`, `lib/theme.ts` (`toCssVars`, `contrastRatio`, `themeWarnings`). Verify: unit tests theme.
- [x] **T3 — Helpers** (R-INV-05, R-INV-12, R-CFG-02, sharing): `lib/format.ts`, `lib/calendar.ts`, `lib/validate.ts`, `lib/meta.ts` (+ `QRCode` component). Verify: unit tests format/calendar/validate/QR.
- [x] **T4 — Persistence** (R-DATA-02/03): `lib/supabase.ts`, `lib/repo.ts`, `supabase/schema.sql`. Verify: unit tests repo (seed/local/fallback).
- [x] **T5 — Invitation shell + first sections** (R-INV-01–05): `InvitationView`, `useInvitation`, `useCountdown`, `useReveal`, `Ornament`, Cover/Dedication/Family/When. Verify: build + render check.
- [x] **T6 — Remaining sections** (R-INV-06–16): Where, Itinerary, DressCode, Words, Gallery, Rsvp, Album, Gifts, AccessPass, Music, Footer. Verify: build + render.
- [x] **T7 — Invitation styling** (R-INV-17, non-functional): `invitation.css`, responsive 360–430, focus-visible, reduced motion, reveal animations. Verify: e2e overflow + reduced motion.
- [x] **T8 — Config view** (R-CFG-01–06): `ConfigPage`, field primitives, all section editors, save/reset/export/import, validation display, contrast warnings, local-only notice. Verify: build + e2e.
- [x] **T9 — Unit tests** (all): vitest suite for format, calendar, validate, theme, repo, QR component.
- [x] **T10 — E2E tests** (all): Playwright invitation spec + config spec; install chromium; run green.
- [x] **T11 — Docs + final checks** (sharing/deploy): README (setup, Supabase, Vercel deploy, WhatsApp link), final `pnpm build` + `pnpm test` + Playwright; update `openspec/config.yaml` statuses; write `verify-report`.

## Commit / slice map

| Slice | Tasks | Commit message |
| --- | --- | --- |
| 1 | T1–T4 (+T9 partial) | `feat: scaffold invitation app with data model, themes, helpers and persistence` |
| 2 | T5–T7 (+T9, T10 invitation) | `feat: build ivory and gold invitation view with all sections and QRs` |
| 3 | T8, T11 (+T9/T10 config) | `feat: build invitation configuration form with validation and JSON tools` |

> Order note: T9/T10 run incrementally; each slice includes its tests and stays reviewable on its own. Remote push/PR creation is a human decision and was not performed.
