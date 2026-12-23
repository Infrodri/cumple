# Archive Report: invitacion-cumple-v1

**Change:** `invitacion-cumple-v1`
**Date:** 2026-12-23
**Artifact store:** OpenSpec
**Final status:** archived / complete

## Summary

Delivered the v1 digital birthday invitation at `/` and its data configuration form at `/config`, both driven by one `InvitationConfig` document. Default theme is ivory & gold; the reference burgundy/gold token set ships as an alternate preset; custom tokens are editable with WCAG contrast warnings. All sections are implemented with automatic hiding for empty optional sections.

## Artifacts

- `proposal.md` — intent, scope, delivery strategy, out of scope
- `spec.md` — data model, R-INV-01..17, R-CFG-01..06, R-DATA-01..03, theme tokens, NFRs, acceptance checks
- `design.md` — architecture, file map, persistence contract, config test IDs, testing strategy, deployment
- `tasks.md` — T1–T11 all checked; slice/commit map
- `verify-report.md` — PASS with 41 unit tests, 21 e2e tests, build and visual review; warnings documented
- `reference/target-reference.html` — captured user reference target

## Code delivered

- Vite 8 + React 19 + TS 7 app with plain CSS token theming, `qrcode.react`, optional Supabase persistence, localStorage preview and seed fallback.
- Invitation sections: cover, dedication, family, when (countdown + calendar), where (maps), itinerary, dress code, words, gallery carousel, informative RSVP, collaborative album QR, gifts/bank accordion, access pass QR/code, music toggle, footer.
- Configuration: full-form editors per section, validation with inline errors + summary, save/reset (confirmed)/export/import JSON, dirty/saved feedback, local-only notice, contrast warnings.
- `supabase/schema.sql` with RLS for single-row `default` read/write; `.env.example`; `vercel.json` SPA rewrite; README; Playwright config; unit + e2e suites.

## Verification snapshot

- `pnpm build`: PASS
- `pnpm test`: 41/41 PASS
- `pnpm test:e2e`: 21/21 PASS
- Visual screenshots at 390×844 reviewed for `/` and `/config`

## Carried follow-ups (human decisions / next stage)

1. Replace placeholder event data, gallery images and audio; publish real album link and access code.
2. Provide Supabase URL + anon key (after running `supabase/schema.sql`) if shared cross-device persistence is wanted; smoke-test live save/load.
3. Connect remote, push branch `feat/invitacion-cumple-v1`, open stacked PR slices if desired, deploy to Vercel and share `/` (never `/config`) via WhatsApp.
4. Add authentication to `/config` before a multi-user stage; consider per-guest access passes and RSVP capture only if scope changes.

## Commits

Work-unit commits created on `feat/invitacion-cumple-v1` following the slice map in `tasks.md` (no push, no PR, no deploy performed).
