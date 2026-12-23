# Spec: invitacion-cumple-v1

**Change:** `invitacion-cumple-v1`
**Date:** 2026-12-23
**Artifact store:** OpenSpec
**Status:** Verified & archived (2026-12-23) — see `verify-report.md` / `archive-report.md`
**Reference target:** `reference/target-reference.html` (captured from user-provided template — sections, layout, copy patterns, theme tokens)
**Proposal:** `../proposal.md`

---

## 1. Overview

The product is a mobile-first digital birthday invitation with **two views driven by one invitation data model**:

| View | Route | Purpose |
| --- | --- | --- |
| Invitation view | `/` | The public, shareable invitation rendered from the event data. |
| Configuration view | `/config` | A form holding every piece of data the invitation needs; edits update what the invitation renders. |

Language rules: all **invitation-facing copy is Spanish** (event audience). Configuration view labels may be Spanish as well (it is a user-facing tool). Technical artifacts stay in English.

The reference captures the **functional and visual target** (section order, ornamental printed-card feel, interactions). Our default theme is **ivory & gold** (see §7); the reference's dark burgundy token set is offered as an alternate preset through the same token layer.

---

## 2. Invitation data model (conceptual)

One invitation document (`InvitationConfig`). All fields except identity and date are optional and their sections are hidden when empty. A seed file with placeholder data MUST exist so both views render before any real data is entered.

```ts
type InvitationConfig = {
  event: {
    kicker: string;            // "Tengo el honor de invitarte a"
    monogram: string;          // "V" or "XV"
    honoreeName: string;       // "Valentina"
    motive: string;            // "Mis XV años" / "Mi cumpleaños"
    dateTime: string;          // ISO 8601 local date-time of the celebration
    endDateTime?: string;      // optional, used for calendar export; default +3h
    coverMessage: string;      // cover paragraph
    closingMessage?: string;   // "Palabras" section paragraph
    dedication?: { kicker: string; label: string }; // "Para ti" / "Invitado especial"
  };
  theme: {
    preset: "ivory-gold" | "burgundy-gold" | "custom";
    tokens: Record<ThemeToken, string>; // see §7
  };
  family: {
    parents: FamilyEntry[];    // role + name; empty => section hidden
    padrinos: FamilyEntry[];   // role? + name; empty => section hidden
  };
  venues: Venue[];             // 1..n cards; empty => section hidden
  itinerary: ItineraryItem[];  // empty => section hidden
  dressCode?: { text: string; palette: string[]; note?: string };
  gallery: { src: string; alt: string }[]; // empty => section hidden
  rsvp?: { message?: string; deadlineText: string; note?: string }; // informative only
  gifts: {
    table?: { storeName?: string; url: string; note?: string };
    bank?: { intro?: string; rows: { label: string; value: string }[] }; // expandable
  };
  album?: { url: string; caption?: string };   // shared Google Photos/Drive album
  accessPass?: { title: string; subtitle: string; code: string; qrValue?: string };
  music?: { audioUrl: string; title?: string; autoplayOnContinue: boolean };
};

type FamilyEntry = { role: string; name: string };
type Venue = { kind: string; label: string; name: string; address: string; time?: string; mapQuery: string; mapUrl?: string };
type ItineraryItem = { time: string; title: string; detail?: string; icon?: string };
```

`ThemeToken` = the `--inv-*` token names from the reference:
`primary, accent, gold, bg, bg-warm, surface, surface-strong, border, border-strong, text, text-muted, text-subtle, glow-primary, glow-accent, font-display, font-body, font-mono`.

---

## 3. Capability: Invitation view (`/`)

### R-INV-01 — Canvas and shell

- The invitation MUST render inside a centered canvas `max-width: 560px`, mobile-first from 360px up, with no horizontal scroll at 360–430px.
- The page `<html lang="es">` and the document `<title>`/meta description MUST be derived from the event data (`honoreeName` + `motive`).
- On first load the page MUST show the cover as the first screen; pressing **Continúa** reveals the remaining sections (scroll/reveal).

#### Scenarios
- **Given** the invitation view at 390px width **When** it loads **Then** the cover fills the first viewport and no element overflows horizontally (`scrollWidth <= innerWidth`).
- **Given** the page is shared as a link **When** a crawler reads the HTML **Then** the title contains the honoree name and motive, and OG title/description match.

### R-INV-02 — Cover

MUST display, in order: `kicker`, `monogram`, `honoreeName`, `motive`, event date (month, day, year in Spanish, e.g. `FEBRERO 27 2027`), `coverMessage`, and a **Continúa** button. Ornaments are decorative (`aria-hidden`).

- **Given** the seed data **When** the cover renders **Then** all six fields are visible and the month/day/year are shown in Spanish.

### R-INV-03 — Dedication (`Para ti`)

If `event.dedication` is present, MUST show `kicker` and `label` as a small ornamental block after the cover. Hidden when absent.

### R-INV-04 — Family: parents & padrinos

- MUST show two distinct ornamental blocks: `I — Con el cariño de` (parents) and `II — Padrinos`.
- Each block renders every `FamilyEntry` as `role` + `name`.
- A block with an empty array MUST NOT render (nor its divider/heading).
- The configuration view can add/remove entries (R-CFG-03); the invitation only reflects them.

#### Scenarios
- **Given** `parents` has 2 entries and `padrinos` has 1 **When** the section renders **Then** both blocks appear with 3 names total.
- **Given** `padrinos` is empty **When** the invitation renders **Then** the Padrinos block and its heading are absent and no empty gap remains.

### R-INV-05 — When (date + countdown + calendar)

- MUST display weekday, time (`HH:mm hrs`), full date, and a live countdown to `event.dateTime` with four units labeled `Días`, `Horas`, `Min`, `Seg`.
- Countdown MUST update at least once per second, clamp at `00` after the target passes (never negative), and clean up its interval on unmount.
- MUST provide **Agregar al calendario** that opens a Google Calendar event template URL built from `honoreeName`, `motive`, `dateTime`/`endDateTime`, and the first venue address/name. Opens in a new tab with `noopener`.

#### Scenarios
- **Given** target is 1 day 2 hours ahead **When** the countdown renders **Then** values match days/hours/minutes/seconds until the target and change after one second.
- **Given** target is in the past **When** the countdown renders **Then** all units show `00`.
- **Given** the user activates **Agregar al calendario** **Then** a Google Calendar URL opens with encoded title, dates, and location.

### R-INV-06 — Where (venues, maps)

- For each `Venue` (in order) MUST render an ornamental numbered card: index (`01`, `02`…), `label`, `name`, `address`, `time` if present, an embedded Google Maps iframe (`https://maps.google.com/maps?q=<mapQuery>&output=embed&z=15`, `loading="lazy"`, `title` = `Mapa de <name>`), and a **Cómo llegar** link (`https://maps.google.com/maps?q=<mapQuery>`) with `aria-label="Cómo llegar a <name>"`, opened in a new tab with `noopener`.
- Venues render as cards; one venue or many MUST both work. Empty list hides the section.
- Map iframes MUST NOT block initial render (lazy) and MUST keep their 180px height as in the reference.

### R-INV-07 — Itinerary

If `itinerary` is non-empty, MUST render the heading `Itinerario` and a timeline of items, each with time, title, optional detail, and optional decorative icon. Items render in the given order. Empty hides the section.

### R-INV-08 — Dress code

If `dressCode` is present, MUST show `text`, optional `note`, and `palette` as color swatches; each swatch has an accessible label with its hex value (swatches are decorative marks, text carries the meaning).

### R-INV-09 — Words / Palabras

If `event.closingMessage` is present, MUST render it as a centered section (`Palabras` or equivalent heading).

### R-INV-10 — Gallery

- If `gallery` is non-empty, MUST render a carousel with one photo at a time, a counter `NN / TT`, dot controls, previous/next buttons with `aria-label`, keyboard support (Left/Right), and pointer swipe on touch.
- Images MUST use `loading="lazy"`, `decoding="async"`, descriptive `alt`, and fixed aspect-ratio containers (no layout shift).
- Gallery with 1 image MUST render without broken controls (controls hidden).
- Empty gallery hides the section.

### R-INV-11 — RSVP (informative only)

- If `rsvp` is present, MUST render the heading `Confirma tu asistencia`, `message`, `deadlineText`, optional `note`.
- MUST NOT contain attendance buttons, counters, forms, or any response capture. (Reference buttons "Confirmar asistencia / No podré asistir" are intentionally excluded from v1.)
- Empty `rsvp` hides the section.

### R-INV-12 — Collaborative album

- If `album` is present, MUST render the **Álbum en vivo** block with: caption (`album.caption` or default), a **Ver álbum del evento** link (`album.url`, opens in a new tab with `noopener`), and a QR code whose payload is exactly `album.url`.
- The QR MUST be an inline SVG/Canvas rendered client-side (no external QR image service) with an accessible name.
- If `album.url` is not a valid `http(s)` URL, the block MUST show the invalid-link message from configuration validation semantics and MUST NOT render a broken QR.
- Empty `album` hides the section.

### R-INV-13 — Gifts & bank details

- If `gifts.table` is present, MUST render a **Mesa de regalos** card with `storeName` (or default), a **Ver mesa** link (`url`, new tab, `noopener`), optional `note`.
- If `gifts.bank` has rows, MUST render a **Datos bancarios** accordion/toggle (`aria-expanded`) closed by default; activating **Toca para ver los datos** reveals each `label` + `value`; toggling again hides them. Text is selectable.
- If both are absent the section is hidden; if only one exists it renders alone.

### R-INV-14 — Access pass (single shared QR)

- If `accessPass` is present, MUST render the **Tu pase de acceso** card with `title`, `subtitle`, a QR whose payload is `accessPass.qrValue ?? <invitation public URL>`, and the visible `code` (e.g. `Código · DEMO0000`).
- One pass renders for everyone; there is no per-guest logic in v1.

### R-INV-15 — Background music

- If `music` is present, MUST render an `<audio>` element (`loop`, `preload="none"`, `src = music.audioUrl`) and a floating toggle button fixed bottom-right within the canvas.
- Because browsers block autoplay, playback MUST start only after a user gesture: pressing **Continúa** (when `autoplayOnContinue` is true) or the toggle button. The toggle MUST reflect playing/muted state with `aria-label` (`Silenciar música` / `Activar música`) and an accessible text label (`Música`).
- If the audio file fails to load, the control MUST remain non-blocking and reflect the inactive state without console-blocking errors.

### R-INV-16 — Footer

MUST close the page with a short personal signature line (names/date from data). It MUST NOT include third-party template branding or a "Crea la tuya" link.

### R-INV-17 — Reveal motion

- Sections MAY animate in on scroll (fade/translate, reference `data-reveal`).
- `prefers-reduced-motion: reduce` MUST disable animations/transitions for reveals, countdown flips, carousel slides, and the floating music button.

---

## 4. Capability: Configuration view (`/config`)

### R-CFG-01 — Form coverage

The form MUST expose every field of `InvitationConfig` grouped in sections mirroring the invitation:

1. **Evento** — kicker, monogram, honoreeName, motive, dateTime, endDateTime, coverMessage, closingMessage, dedication (kicker, label; toggle to enable/remove).
2. **Tema** — preset selector (`ivory-gold`, `burgundy-gold`, `custom`) and token overrides.
3. **Familia** — two lists (parents, padrinos) with add/remove entry; each entry has `role` and `name`.
4. **Lugares** — list of venue cards with add/remove/reorder (up/down); fields kind, label, name, address, time, mapQuery, mapUrl (optional).
5. **Itinerario** — list of items with add/remove/reorder; fields time, title, detail, icon.
6. **Dress code** — enable toggle, text, note, palette add/remove hex colors.
7. **Galería** — list of `{src, alt}` add/remove/reorder; enable/disable.
8. **RSVP** — message, deadlineText, note (informative).
9. **Regalos** — table (storeName, url, note) enable/disable; bank rows add/remove (label, value).
10. **Álbum** — url, caption.
11. **Pase de acceso** — title, subtitle, code, qrValue.
12. **Música** — audioUrl, title, autoplayOnContinue.

Every optional block MUST have a clear enable/remove control; removing all entries of a list MUST be reflected as hidden section in the invitation.

### R-CFG-02 — Validation

- Required: `honoreeName`, `motive`, `dateTime` (valid date), `kicker`, `coverMessage`. Missing/invalid fields MUST show inline Spanish error messages associated via `aria-describedby`/`aria-invalid` and block saving.
- URL fields (`album.url`, `gifts.table.url`, `mapUrl`, `music.audioUrl`) MUST accept absolute `https?://` URLs or repo-relative paths starting with `/`; anything else is an inline error. `album.url` MUST be rejected if empty when the album block is enabled.
- Palette values MUST be valid `#RGB`/`#RRGGBB` hex.
- Date `dateTime` MUST be a valid ISO datetime.

### R-CFG-03 — Editing actions

- Add/remove rows for family, venues, itinerary, palette, gallery, bank rows; reorder venues, itinerary, gallery.
- Every change MUST update the invitation preview data; a **Ver invitación** link opens `/` with the current saved data.
- MUST provide **Guardar** (persist), **Restablecer a datos de ejemplo** (confirm before overwrite), and **Exportar JSON / Importar JSON** (download and file picker) so data can always be carried between environments.

### R-CFG-04 — Feedback states

- Save in progress: button disabled with busy indicator; success confirmation message; failure message (Spanish) with retry possible; unsaved-changes indicator when dirty.
- Loading state while fetching saved data; error state if fetch fails with a retry.
- No data loss on validation failure.

### R-CFG-05 — Access separation

- `/config` MUST NOT be linked from the invitation view.
- The configuration view is a tool page; it MUST NOT require guest-facing login in v1 (documented limitation).

### R-CFG-06 — Accessibility

All labels bound to inputs; keyboard operable lists and toggles; visible focus; errors announced.

---

## 5. Capability: Persistence & data source

### R-DATA-01 — Single source, two views

- Both views MUST read the same invitation document. The invitation view MUST render the last saved data; when none is saved it renders the seed data (`src/data/seed` or equivalent, decided in design).
- The seed data MUST contain valid placeholder content for every section so the invitation is fully demonstrable out of the box (placeholders must not impersonate real third-party businesses).

### R-DATA-02 — Shared persistence

- When a shared store is configured (Supabase: project URL + anon key via Vercel/environment variables), saving in `/config` MUST persist for all devices/browsers and the invitation view MUST load the saved document instead of the seed.
- When the shared store is NOT configured, `/config` MUST still work using a local store (browser) for preview, and MUST clearly indicate that changes are local-only.
- Storage failures MUST NOT break the public invitation: it MUST fall back to the seed and render.

### R-DATA-03 — Seed vs saved precedence

- Saved document wins over seed. Removing/resetting returns to seed.
- Data MUST be sanitized/validated on load; malformed stored data falls back to seed with a non-blocking notice in `/config`.

---

## 6. Capability: Theme tokens

- The invitation MUST style itself exclusively through the `--inv-*` custom properties (§2) applied on a root wrapper, with values coming from `theme.tokens`; fonts from `theme.tokens.font-display` / `font-body` / `font-mono` (Google Fonts or `@font-face`, loaded once).
- Presets:
  - `ivory-gold` (**default**): warm ivory canvas, dark ink text, gold accents (e.g. bg `#FBF6EC`, surface `#FFFFFF`, text `#2B2118`, muted `#6B5D4C`, gold `#B8893B`, borders `rgba(43,33,24,0.12)`).
  - `burgundy-gold`: reference palette (`#1A0B12` bg, `#7B1E3A` primary, `#C9A961` gold, `#F5E6C8` text, etc.).
  - `custom`: user-edited tokens.
- Text contrast on the active background MUST meet WCAG AA (normal text ≥ 4.5:1); the configuration view MUST warn (not block) when a token combination fails contrast.

---

## 7. Non-functional requirements

- **Mobile-first**: 360–430px primary; canvas max 560px; touch targets ≥ 44px; no horizontal scroll.
- **Accessibility**: semantic landmarks and heading order; icon buttons have accessible names; decorative graphics `aria-hidden`; visible `:focus-visible`; reduced motion honored (R-INV-17).
- **Performance**: heavy media lazy-loaded (`<img loading="lazy">`, maps iframe lazy, audio `preload="none"`); no blocking third-party scripts; QR generated in-bundle.
- **Resilience**: missing/broken image or audio does not crash sections; invalid URLs blocked by validation.
- **Sharing**: public base URL on Vercel; HTML metadata (title, description, OG/Twitter basic tags) derived from event data; clean WhatsApp preview.
- **Testing hooks**: stable `data-section="<key>"` attributes on each invitation section (e.g. `cover`, `family`, `when`, `where`, `itinerary`, `dresscode`, `gallery`, `rsvp`, `album`, `gifts`, `pass`, `music`, `footer`) and `data-testid` on configuration controls.

---

## 8. Out of scope (v1)

- Guest RSVP capture/submission and guest lists (reference RSVP buttons excluded).
- Per-guest personalized links or passes (dedication is static text).
- Multi-user accounts, private dashboards, multi-event platform.
- Photo uploads into the album (link + QR only).
- Payment/money flow.
- Admin authentication beyond documenting the limitation.

---

## 9. Acceptance checks (high level)

1. `pnpm build` succeeds; app runs locally and both routes render.
2. Playwright (mobile viewport 390×844): all sections from seed render; countdown ticks; maps iframes present with accessible titles; calendar link opens; carousel navigates; bank accordion toggles; both QRs render and decode to the configured payloads; music toggle reflects state after **Continúa**; reduced-motion disables reveals.
3. Config view: edit a field (e.g. `honoreeName`) → save → `/` shows the new value; add then remove a padrino → section hides; invalid album URL blocks save with inline error; export/import round-trips the document.
4. Hide rules: empty family/gallery/itinerary/rsvp/gifts/album blocks render nothing.
5. No horizontal overflow at 360, 390, 430px; axe/contrast spot check passes for default theme.
6. With shared store configured (design-dependent) saved data loads across a fresh browser context; without it, local-only notice appears.

---

## 10. Open points carried to design

- Stack and project scaffold (proposed direction: Vite + React + TypeScript, static deploy on Vercel; final in `sdd-design`).
- Persistence mechanics: Supabase table + RLS approach and env vars; local fallback store; config view access limitation.
- QR generation library/bundle choice (client-side, no external service).
- Map embed approach without API key (`maps.google.com/maps?q=…&output=embed`).
- Font loading strategy (Google Fonts link vs self-hosted woff2) for performance.
- Theme conflict resolution (default `ivory-gold` per product decision; `burgundy-gold` reference preset available) — confirm with user in design review.
