# Design: invitacion-cumple-v1

**Change:** `invitacion-cumple-v1`
**Date:** 2026-12-23
**Spec:** `spec.md` · **Proposal:** `proposal.md` · **Reference:** `reference/target-reference.html`
**Artifact store:** OpenSpec

---

## 1. Architecture decision

| Concern | Decision | Why |
| --- | --- | --- |
| Stack | **Vite 8 + React 19 + TypeScript 7**, pnpm | Static SPA, instant dev, zero server runtime, Vercel-native static hosting; React matches the skill set (`vercel-react-best-practices`). |
| Styling | **Plain CSS** with `--inv-*` custom properties injected from `theme.tokens` | The reference is token-driven (`--inv-*`); plain CSS keeps theme switching exact and dependency-free. |
| Routing | Tiny path switch in `App.tsx` (`/config` → ConfigPage, else InvitationView) + Vercel SPA rewrite | Only 2 routes; no router dependency needed. |
| QR | `qrcode.react` (`QRCodeSVG`) rendered client-side | Inline SVG, no external service, accessible `<title>`, perfect for both QRs. |
| Maps | Keyless iframe `https://maps.google.com/maps?q=<mapQuery>&output=embed&z=15` + `Cómo llegar` link | Same as reference; no API key needed. |
| Calendar | Google Calendar template URL (`action=TEMPLATE`) with UTC `dates` | No backend, works in all browsers. |
| Music | Native `<audio loop preload="none">` + custom toggle | Autoplay-safe: playback starts on **Continúa** or toggle gesture. |
| Persistence | Repository abstraction: **Supabase** (`invitations` single row) when `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` exist, else **localStorage**; seed fallback always | Satisfies R-DATA-01/02/03; invitation never breaks without env keys; shared store is opt-in at deploy time. |
| Tests | Vitest + Testing Library (unit) + Playwright (e2e, mobile viewport) | Verify helpers/validation and real flows. |
| Deployment | Vercel static build (`pnpm build` → `dist/`), SPA rewrite | Public link ready for WhatsApp. |

## 2. Directory structure

```
cumple/
├─ index.html                       # lang=es, fonts, meta/OG defaults
├─ package.json · tsconfig.json · vite.config.ts · playwright.config.ts · vercel.json · .env.example
├─ public/
│  ├─ gallery/gallery-{1..4}.svg    # seed placeholder photos
│  ├─ audio/music.wav               # seed placeholder loop
│  └─ favicon.svg
├─ supabase/schema.sql              # invitations table + RLS policies
├─ src/
│  ├─ main.tsx · App.tsx · vite-env.d.ts
│  ├─ types/invitation.ts
│  ├─ data/seed.ts · themePresets.ts
│  ├─ lib/format.ts · calendar.ts · validate.ts · theme.ts · meta.ts
│  ├─ lib/supabase.ts · repo.ts
│  ├─ hooks/useInvitation.ts · useCountdown.ts · useReveal.ts
│  ├─ components/ui/QRCode.tsx · Field.tsx · Ornament.tsx
│  ├─ components/invitation/InvitationView.tsx + section components
│  ├─ components/config/ConfigPage.tsx + section components
│  └─ styles/global.css · invitation.css · config.css
├─ tests/unit/*.test.ts(x)
└─ e2e/invitation.spec.ts · config.spec.ts
```

## 3. Data model & types (`src/types/invitation.ts`)

Implements `spec.md` §2 literally as `InvitationConfig` + `ThemeTokens` (camelCase) + literal unions (`ThemePreset`, `InvitationSource`). `theme.tokens` always holds resolved token values (a preset selection copies its token set; editing any token switches `preset` to `custom`).

## 4. Theme system

- `ThemeTokens` keys map to CSS vars: `primary→--inv-primary`, `bgWarm→--inv-bg-warm`, `fontDisplay→--inv-font-display`, etc. (`toCssVars(tokens)` returns a `CSSProperties` object cast to a CSS-var record, applied on the view root).
- Presets (`data/themePresets.ts`):
  - `ivory-gold` (default): bg `#FBF6EC`, bgWarm `#F4EAD8`, surface `rgba(43,33,24,0.035)`, surfaceStrong `rgba(43,33,24,0.07)`, border `rgba(43,33,24,0.14)`, borderStrong `rgba(43,33,24,0.26)`, text `#2B2118`, textMuted `rgba(43,33,24,0.74)`, textSubtle `rgba(43,33,24,0.52)`, primary `#8A6A2F`, accent `#6E5320`, gold `#A67C33`, glowPrimary `rgba(184,137,59,0.22)`, glowAccent `rgba(138,106,47,0.16)`; fonts Cormorant Garamond / Raleway / ui-monospace stack.
  - `burgundy-gold`: tokens copied from the reference (`#1A0B12`, `#7B1E3A`, `#5C1226`, `#C9A961`, `#F5E6C8`, rgba surfaces/borders as captured).
- `contrastRatio(fg, bg)` (relative luminance) powers `themeWarnings(tokens)` → warning string when text/bg contrast < 4.5 (warn only, never blocks).
- QR fg/bg always forced to `#000000`/`#FFFFFF` for scanner reliability (independent of theme).

## 5. Helpers

| Module | Exports | Behavior |
| --- | --- | --- |
| `lib/format.ts` | `parseLocal(iso)`, `MONTHS_ES`, `WEEKDAYS_ES`, `formatCoverDate`, `formatWeekday`, `formatTime24`, `formatLongDate`, `getRemaining(targetIso, nowMs)` | Spanish date pieces; `getRemaining` returns `{days,hours,minutes,seconds}` clamped ≥ 0. |
| `lib/calendar.ts` | `buildGoogleCalendarUrl(config)` | `action=TEMPLATE`, `text=<motive> · <honoreeName>`, `dates=<UTC start>/<UTC end>` (end = `endDateTime` or +3h), `location` = first venue `name, address`, `details=coverMessage`. |
| `lib/validate.ts` | `validateInvitation(config): Record<path,string>`, `isValidUrlLike(v)`, `isHexColor(v)`, `isStructurallyValid(raw): raw is InvitationConfig` | Rules from spec R-CFG-02 + structural guard for stored/imported JSON. Spanish messages. Paths: `event.honoreeName`, `event.dateTime`, `venues.0.name`, `album.url`, `gifts.table.url`, `music.audioUrl`, `dressCode.palette.0`, etc. |
| `lib/meta.ts` | `applyDocumentMeta(config | null)` | Sets `document.title`, description, OG/Twitter title+description (`<honoreeName> · <motive>`). |
| `lib/theme.ts` | `PRESETS`, `tokensForPreset`, `toCssVars`, `contrastRatio`, `themeWarnings`, `resolveTheme` | Token layer. |
| `lib/repo.ts` | `loadInvitation()`, `saveInvitation(config)`, `resetInvitation()`, `isSharedStoreConfigured()`, `LOCAL_KEY` | See §6. |
| `hooks/useInvitation.ts` | `useInvitation()` → `{ state: 'loading'|'ready', config, source, notice }` | Loads via repo; falls back to seed on any error. |
| `hooks/useCountdown.ts` | `useCountdown(targetIso)` | 1 s interval, cleanup, clamps at zero. |
| `hooks/useReveal.ts` | `useReveal()` | `IntersectionObserver` adds `.is-visible` to `[data-reveal]`; if `prefers-reduced-motion` or no IO, marks all visible immediately. |

## 6. Persistence (`lib/repo.ts`)

- Environment: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. `isSharedStoreConfigured()` = both non-empty.
- Client created lazily (`lib/supabase.ts`).
- `loadInvitation()`:
  1. Shared configured → `select('data').eq('id','default').maybeSingle()`.
     - Row valid (`isStructurallyValid` + `validateInvitation` has no errors) → `{config, source:'supabase'}`.
     - No row → `{config: seed, source:'seed'}`.
     - Invalid or request error → `{config: seed, source:'seed', notice}` (never throws to the view).
  2. Shared not configured → read `localStorage[LOCAL_KEY]`; valid → `{config, source:'local'}`; missing/invalid → seed (+ notice when invalid).
- `saveInvitation(config)`: shared configured → `upsert({id:'default', data: config, updated_at: new Date().toISOString()}, {onConflict:'id'})`; else write localStorage. Throws on failure so `/config` can show the error.
- `resetInvitation()`: saves `seedInvitation` through the same path (both views return to seed).
- `supabase/schema.sql`: table `invitations (id text primary key, data jsonb not null, updated_at timestamptz default now())`; RLS enabled; anon `select` policy; anon `insert`/`update` policy limited to `id = 'default'` (documented v1 limitation, no auth).

## 7. Invitation view (`components/invitation/`)

- `InvitationView` loads config; root `<div class="inv-root" style={toCssVars(tokens)}>` → `<div class="inv-canvas" data-invitation-canvas>`; calls `useReveal`, `applyDocumentMeta`.
- Sections (each rendered only when its data exists, each with `data-section`): `Cover` (includes `Dedication`), `Family` (parents + padrinos blocks, each hidden when empty), `When` (`useCountdown`, calendar link), `Where`, `Itinerary`, `DressCode`, `Words`, `Gallery`, `Rsvp`, `Album` (link + QR `data-testid="qr-album"`), `Gifts` (table card + bank accordion `aria-expanded`), `AccessPass` (QR `data-testid="qr-pass"` + code), `Footer`. `MusicToggle` fixed bottom-right.
- **Continúa** (button in cover): if `music?.autoplayOnContinue` calls `audio.play()` (catch rejection silently) and scrolls to the first section after cover (smooth unless reduced motion).
- QR payloads: album = `album.url`; pass = `accessPass.qrValue?.trim() || window.location.origin + '/'`.
- Gallery: index state, prev/next (`aria-label` "Foto anterior"/"Foto siguiente"), dot buttons ("Ir a la foto N"), counter `NN / TT`, ArrowLeft/ArrowRight handling, pointer down/up swipe (>40px), controls omitted when `gallery.length === 1`.
- Music: `<audio loop preload="none" src>`; `onPlay/onPause/onError` sync `playing`; toggle button `aria-label` = `playing ? "Silenciar música" : "Activar música"`, `aria-pressed`, visible label `Música`; wrapper `data-section="music"`.
- Maps: iframe `title="Mapa de <name>"`, `loading="lazy"`, height 180; link opens `venue.mapUrl || https://maps.google.com/maps?q=<encoded mapQuery>` in new tab with `noopener noreferrer` and `aria-label="Cómo llegar a <name>"`.
- Reduced motion + reveal handled in CSS (`@media (prefers-reduced-motion: reduce)` disables transitions/animations and forces `.is-visible`).
- SEO: `applyDocumentMeta`; `index.html` carries defaults + Google Fonts (Cormorant Garamond + Raleway, `display=swap`).

## 8. Configuration view (`components/config/`)

- `ConfigPage` state: `config`, `loadState` (`loading|ready|error`), `source` (`seed|local|supabase`), `notice`, `dirty`, `saveState` (`idle|saving|saved|error`), `savedMessage`, `resetConfirmOpen`, `importError`.
- `mutate(fn)` = `structuredClone(config)` → `fn(draft)` → `setConfig(draft)`; marks dirty, clears `saved`.
- `errors = useMemo(() => validateInvitation(config), [config])`; inline errors always shown per field + summary banner on failed save; save blocked while `errors` non-empty or `saving`.
- Actions: **Guardar** (save via repo; success/failure feedback), **Ver invitación** (link `/`), **Restablecer datos de ejemplo** (inline confirm → `resetInvitation()` + reload seed), **Exportar JSON** (Blob download `invitacion-datos.json`), **Importar JSON** (file input → parse → structural check → replace form state dirty; invalid file → Spanish error).
- Field primitives (`components/ui/Field.tsx`): `TextField`, `TextAreaField`, `ToggleField`, `SelectField` with `useId`, `<label>`, `aria-invalid`, `aria-describedby` error id. Config sections: `EventSection`, `ThemeSection` (preset select, token inputs in `<details>`, contrast warnings), `FamilySection` (parents/padrinos add/remove), `VenuesSection` (add/remove/up/down), `ItinerarySection` (same), `DressCodeSection` (enable toggle, palette add/remove), `GallerySection` (add/remove/up/down), `RsvpSection` (toggle), `GiftsSection` (table toggle + bank rows), `AlbumSection`, `PassSection`, `MusicSection`. List control `data-testid`s: `add-parent`, `remove-parent-<i>`, `add-padrino`, `remove-padrino-<i>`, `add-venue`, `venue-<i>-up/down/remove`, `add-itinerary`, `itinerary-<i>-...`, `add-gallery`, `gallery-<i>-...`, `add-palette`, `remove-palette-<i>`, `add-bank-row`, `remove-bank-row-<i>`.
- Styling in `config.css` with the same ivory/gold palette (base tokens fixed for the tool page).

## 9. Testing strategy

- **Unit (Vitest, jsdom + Testing Library)**: `format`, `calendar`, `validate`, `theme`, `repo` (local/seed/fallback via localStorage stub; `vi.stubEnv` for shared config absence), `QRCode` component (`title` + svg), `Gifts`/`Gallery` light component checks if cheap.
- **E2E (Playwright, Chromium, viewport 390×844)**: against `vite dev` on port 4173 (`reuseExistingServer`). Invitation spec: cover, reveal, all `data-section` hooks, countdown format & tick, maps/iframes/links, calendar href, gallery nav + counter + keyboard, bank accordion, QRs + code, music toggle, reduced-motion, no horizontal overflow at 360/390/430. Config spec: load → edit name → save → `/` reflects; add/remove padrino → section hides; invalid album URL blocks save with inline error; export/import round-trip.
- **Commands**: `pnpm test` (vitest run), `pnpm exec playwright test` (after `pnpm exec playwright install chromium`), `pnpm build` (`tsc -b && vite build` or `tsc --noEmit && vite build`).

## 10. Deployment

- Vercel: framework preset Vite, build `pnpm build`, output `dist`, `vercel.json` rewrite `/(.*) → /index.html`.
- Env vars (optional): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Without them the app is fully functional with seed + local preview.
- Supabase (optional): run `supabase/schema.sql` in the SQL editor before setting env keys.
- `.env.example` documents both; `.env*` gitignored except `.env.example`.

## 11. Tradeoffs & known limitations

- No admin auth for `/config`: anyone with the URL can edit (writes require config; documented in README). Acceptable for v1 single event.
- Supabase anon write policy is scoped to the single `default` row; move to authenticated writes in the multi-user stage.
- Reference RSVP buttons excluded per spec R-INV-11; theme conflict resolved with preset selector (default ivory-gold).
- Google Fonts are loaded from the network; font stacks fall back gracefully offline.
- Seed images/audio are local placeholders to swap with real assets later.
