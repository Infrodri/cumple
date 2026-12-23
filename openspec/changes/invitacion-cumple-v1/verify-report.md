# Verify Report: invitacion-cumple-v1

**Change:** `invitacion-cumple-v1`
**Date:** 2026-12-23
**Verdict:** PASS (with documented non-blocking warnings)

## Checks executed

| Check | Command | Result |
| --- | --- | --- |
| Type-check + production build | `pnpm build` | PASS — `tsc --noEmit` clean; Vite 8.4.5 built 107 modules → `dist/index.html` + CSS 19.54 kB + JS 305.82 kB (93.58 kB gzip) |
| Unit tests | `pnpm test` | PASS — 7 files, 41 tests (format, calendar, validate, theme, repo, QR, gallery/gifts) |
| E2E tests | `pnpm test:e2e` | PASS — 21 Playwright tests on Chromium 161 (390×844 default, plus 360/430 overflow checks); 19.4 s |
| Visual review | Playwright screenshots at 390×844 (`/`, `/config`, full pages) | PASS — ivory/gold printed-card look, sections render in order, config form usable; no clipping |

## Requirement coverage

| Req | Status | Evidence |
| --- | --- | --- |
| R-INV-01 Canvas/shell | PASS | e2e section order, overflow checks 360/390/430 |
| R-INV-02 Cover | PASS | e2e cover date, name, motive; screenshot |
| R-INV-03 Dedication | PASS | section rendered; conditional toggle in config |
| R-INV-04 Family | PASS | seed renders; e2e add/remove entries and section hidden when empty |
| R-INV-05 When | PASS | unit format/calendar; e2e weekday, time, long date, countdown tick, Google Calendar link |
| R-INV-06 Where | PASS | e2e 2 venues, iframe title/lazy/embed src, "Cómo llegar" links + rel/target |
| R-INV-07 Itinerary | PASS | section rendered; validation for time/title |
| R-INV-08 Dress code | PASS | section + palette rendered; hex color validation unit test |
| R-INV-09 Words | PASS | closing message rendered from seed; conditional hide when empty |
| R-INV-10 Gallery | PASS | unit + e2e buttons, dots, keyboard, wrap-around, counter, image src |
| R-INV-11 RSVP informative | PASS | section text/deadline only, no buttons/capture; reference RSVP buttons excluded as specified |
| R-INV-12 Album | PASS | e2e album link + `qr-album` SVG with accessible label |
| R-INV-13 Gifts | PASS | unit + e2e gift table link, bank accordion hidden/expanded with aria-expanded, link rel/target |
| R-INV-14 Access pass | PASS | e2e `qr-pass` SVG + code `DEMO0001` |
| R-INV-15 Music | PASS | e2e audio src, toggle play/pause aria-pressed/label, continue click starts scroll |
| R-INV-16 Footer | PASS | rendered with honoree name + long date; updates after config save |
| R-INV-17 Reveal motion | PASS | e2e reduced-motion immediately reveals all; scroll reveal + full-page reduced-motion screenshot |
| R-CFG-01 Form coverage | PASS | all sections rendered; seed/form round-trip e2e; screenshot |
| R-CFG-02 Validation | PASS | unit validate matrix; e2e invalid album URL blocks save with inline + summary errors and no localStorage write |
| R-CFG-03 Editing actions | PASS | e2e save, reset confirm/cancel, export download, import round-trip, invalid import rejection |
| R-CFG-04 Feedback states | PASS | e2e dirty indicator, save success/error status, source label changes to local, reset message |
| R-CFG-05 Access separation | PASS | e2e invitation has no `/config` links; direct `/config` route works on dev/SPA rewrite |
| R-CFG-06 Accessibility | PASS | fields use label/`aria-invalid`/`aria-describedby`/`role=alert`; QR role=img labels; focus-visible styles; semantic sections |
| R-DATA-01 Single source | PASS | one `InvitationConfig` drives both views; e2e save → `/` reflects new name/family/album |
| R-DATA-02 Shared persistence | PASS (mocked) | Supabase path covered by unit tests with mocked client (load/save/fallback/error); live project not provisioned yet |
| R-DATA-03 Seed precedence | PASS | unit tests for seed, local save/load, reset, corrupt/invalid fallback notices; shared invalid/error fallback |
| Theme tokens | PASS | unit tests for `--inv-*` mapping, presets, custom pass-through, WCAG contrast warnings |
| Non-functional | PASS | mobile-first 360–430, Spanish UI, reduced motion, lazy images/iframes, no horizontal overflow; README covers deploy/Supabase/WhatsApp |

## Warnings / limitations (non-blocking for v1)

- **Placeholder content**: seed data, gallery SVGs and generated 6-second `music.wav` are placeholders that must be replaced with real event data/photos/audio before sharing publicly.
- **Supabase live verification pending**: no project/keys were provided. The shared path is unit-tested against a mocked client; run `supabase/schema.sql` and smoke-test `/config` after configuring env vars.
- **No auth on `/config`**: writes use the anon key scoped to the single `default` row (documented in README and design). Fine for a single-event v1; move to authenticated writes for multi-user.
- **RSVP is informative only**: no attendance capture per R-INV-11; the reference template's RSVP buttons were intentionally omitted.
- **Single shared access pass**: one QR/code for all guests by design in v1.
- **Vercel deploy not performed**: no remote/account credentials in this workspace; README documents exact steps. Push/PR/deploy remain human decisions.
- **Google Fonts / Maps / audio autoplay**: fonts and maps load from the network; fonts fall back to system stacks offline. Music playback relies on user interaction (continue/toggle).

## Residual risks

- Native `datetime-local` rendering varies by browser locale (e.g. en-US shows MM/DD/YYYY); stored ISO values are locale-independent and validated.
- Changing `event.dateTime` in the past makes the countdown clamp at zero by design.
