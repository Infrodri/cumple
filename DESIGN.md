# DESIGN.md — Invitación Digital

## Product

Elegant, mobile-first digital birthday invitation landing page with a visual builder (`/config`) that mirrors the reference split layout: live phone preview on the right (desktop) or in a sheet (mobile), design pickers with check badges, envelope opening animation, event fields, cover photos, guided mode and polished motion. Public invitation at `/`, unlisted builder at `/config`.

## Brand language

- **Palette**: ivory `#FBF6EC` / warm ivory `#F4EAD8` with gold `#8A6A2F` / accent `#6E5320`
- **Typography**: Cormorant Garamond (display) + Raleway (body) as base; Playfair Display + Jost and DM Serif Display + Manrope as alternatives
- **Voice**: warm, direct, celebratory; Spanish UI copy

## Visual system

### Tokens (--inv-*)

| Token | Role | Light default |
|-------|------|---------------|
| `--inv-bg` | Canvas background | `#FBF6EC` |
| `--inv-bg-warm` | Gradient stop | `#F4EAD8` |
| `--inv-primary` | Brand gold | `#8A6A2F` |
| `--inv-accent` | Darker gold | `#6E5320` |
| `--inv-gold` | UI gold (buttons, seals) | `#8A6A2F` |
| `--inv-text` | Primary text | `#2B2118` |
| `--inv-text-muted` | Secondary text | `rgba(43,33,24,0.74)` |
| `--inv-text-subtle` | Tertiary text | `rgba(43,33,24,0.52)` |
| `--inv-surface` | Cards, sheets | `rgba(43,33,24,0.035)` |
| `--inv-border` | Hairline borders | `rgba(43,33,24,0.14)` |

### Builder tokens (--cfg-*)

| Token | Role |
|-------|------|
| `--cfg-bg` | Page background `#F3ECDF` |
| `--cfg-surface` | Card background `#FFFDFA` |
| `--cfg-gold` | Primary actions `#8A6A2F` |
| `--cfg-accent` | Hover gold `#6B4F1E` |
| `--cfg-muted` | Secondary text `#6D5E4D` |
| `--cfg-danger` | Errors `#A3261F` |
| `--cfg-ok` | Success `#2F6B3A` |

### Fonts (preloaded)

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600&family=DM+Serif+Display:ital@0;1&family=Jost:wght@300;400;500;600&family=Manrope:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Raleway:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
```

## Layout

### Public invitation (`/`)

- Single column, max-width `560px`, centered (`--inv-canvas-max`)
- Full-height canvas with subtle radial glows from primary/accent
- Sections reveal on scroll via `IntersectionObserver` (`[data-reveal]`)
- Envelope opening overlay (`position: fixed`, z-index 100) when `theme.envelope === 'con-sobre'`
- Template classes on root: `.inv-template-clasica`, `.inv-template-editorial`, `.inv-template-minimal`
- Paper texture classes: `.inv-paper-ninguna`, `.inv-paper-ruido`, `.inv-paper-puntos`, `.inv-paper-acuarela`, `.inv-paper-glitter`
- Preview mode adds `.inv-root--preview` (removes canvas shadow/max-width, forces reveals visible)

### Builder (`/config`)

- **Desktop (≥1024px)**: two-column grid `1fr / 380px max`; left = form in `.bld-paper`, right = sticky `PhonePreview` at `top: 84px`
- **Mobile (<1024px)**: single column; preview opens in bottom sheet from `open-preview` button
- Hero: serif italic "Diseña tu invitación"
- Notices: data source, local-only warning
- `.bld-block` sections: name, design pickers, event details, cover uploader, guest message
- Info box → guided mode button
- Advanced accordion (`<details>`) with legacy sections
- Sticky actions bar: dirty indicator, save status, save button, mobile preview button

## Components

### DesignControls

Horizontal→grid pickers for:
- Templates (3): classic, editorial, minimal — thumbnail preview
- Palettes (6): ivory, burgundy, sage, midnight, blush, terracotta — color dots
- Custom colors (5): bg, primary, accent, text, gold — native `<input type="color">`
- Typography (3): classic, editorial, moderna — "Aa" sample in display font
- Paper textures (5): none, noise, dots, watercolor, glitter — swatch preview
- Envelope (2): con sobre / sin sobre — SVG illustration (closed envelope + wax seal vs open letter + star)

Selection shown with `aria-checked`, check badge pop-in animation, hover lift.

### PhonePreview

- Frame: 330px wide, `--bld-phone-h` clamped 430–660px (desktop) / 360–600px (sheet)
- Screen: scrollable, `transform: translateZ(0)` contains fixed envelope/music
- Flash pulse overlay (`.bld-phone-flash`) on design signature change (theme fields, colors, cover photos)
- Empty state: eye icon + "Completa los detalles del evento…" + missing items list
- Footer notes: "Cada invitado verá su propio nombre aquí…" + "Vista previa · La invitación final puede variar ligeramente."
- Replay button when `con-sobre` and ready; sheet close button on mobile

### GuidedMode

3 steps: "Lo esencial" (name, type, title, date/time, place), "Diseño" (all pickers), "Fotos y mensaje" (cover uploader + guest message)
Progress bar, stepper with check/done states, back/next navigation, exit button.

### InvitationEnvelope

- `preview` prop changes role: `dialog` + `invitation-envelope`/`open-envelope` on `/`; `group` + `preview-envelope`/`preview-open-envelope` in preview
- 3D CSS scene: back, letter (monogram, name, subtitle), pocket, flap, wax seal
- Opening: flap rotates -166deg, letter rises, seal pops and fades; 960ms delay (0 under reduced motion)
- Hint: "Toca el sello para abrir tu invitación" / "Abriendo…"

### Cover

- Optional photo carousel (arch top, rounded bottom) with nav dots/buttons; monogram fallback
- Countdown timer (d/h/m/s) below date
- Template variants: editorial (left-aligned), minimal (uppercase, no ornaments)

### Where

- Embedded Google Maps iframes (`output=embed&z=15`) with `mapQuery` fallback from name+address
- Directions links open in new tab
- Preview mode shows placeholder (dashed border, pin icon) instead of iframe

## Motion

- **Reduced motion** (`prefers-reduced-motion: reduce`): all animations/transitions → 0.001ms, scroll-behavior: auto
- Envelope: 0ms delay under reduced motion
- Reveal: instant visibility under reduced motion
- Builder: check badge pop, panel slide-in, sheet slide-up, thumb appear, flash pulse
- Transitions: `ease`, `cubic-bezier(0.22, 0.8, 0.24, 1)` (expo-out), `cubic-bezier(0.19, 1, 0.22, 1)` (expo-out for pop)

## Accessibility

- Semantic HTML: `<section data-section>`, `<fieldset>` in builder, `<button>` for actions
- ARIA: `role="dialog"`/`role="group"` on envelope, `aria-modal`, `aria-label`, `aria-checked` on pickers, `aria-expanded` on address toggle, `role="progressbar"` on guide progress
- Focus-visible: gold outline on all interactive elements
- Color contrast: theme warnings in builder when custom tokens fail 4.5:1
- Keyboard: arrow keys in pickers, Escape closes sheet, Tab order logical

## Data

Single `InvitationConfig` drives both views:
- `event`: honoreeName (event name), motive (invitation title), dateTime, endDateTime, coverMessage, coverPhotos[], kicker, monogram, eventType, dedication, closingMessage
- `theme`: preset, tokens, template, typography, paperTexture, envelope
- `family`: parents[], padrinos[]
- `venues`: kind, label, name, address, time, mapQuery, mapUrl
- `itinerary`: time, title, detail, icon
- `dressCode`: text, note, palette[]
- `gallery`: src, alt
- `rsvp`: message, deadlineText, note
- `gifts`: table (storeName, url, note), bank (intro, rows[])
- `album`: url, caption
- `accessPass`: title, subtitle, code, qrValue
- `music`: audioUrl, title, autoplayOnContinue

Persistence: PostgreSQL 15 via Prisma 5 (`/api/invitation`, single `Invitation` row `default`) when `DATABASE_URL` is set; otherwise localStorage key `cumple.invitation.v1`; seed fallback.

## Validation

`validateInvitation()` returns field-path-keyed errors:
- Core required: kicker, honoreeName, motive, coverMessage, dateTime (valid ISO)
- Cover photos ≤ 10, valid image sources (data:image/... or http(s))
- Optional address, endDateTime after start
- All nested arrays validated when present
- Structural guard `isStructurallyValid()` for imported JSON

## Build & test

- `pnpm dev` — Vite dev server
- `pnpm build` — TypeScript + Vite production build
- `pnpm test` — Vitest unit (41→55 tests)
- `pnpm test:e2e` — Playwright (32 tests: builder, config, invitation)
- `npx impeccable detect --json --targets …` — design lint

## Impeccable notes

Project initialized with `PRODUCT.md`. Run `npx impeccable doctor` to see setup issues.