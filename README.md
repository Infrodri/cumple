# Birthday Invitation — Digital Invitation & Configuration

Mobile-first digital birthday invitation (Spanish UI, ivory & gold by default) with a visual builder that closely mirrors the reference split layout: live phone preview, design pickers with check badges, envelope opening animation, guided mode and polished motion. Two routes driven by one data document:

| Route | Purpose |
| --- | --- |
| `/` | Public, shareable invitation rendered from the event data. |
| `/config` | Visual builder: event fields, design pickers, live phone preview (desktop: sticky right column; mobile: bottom sheet), guided mode, validation, JSON export/import and reset. |

The invitation has no link to `/config`; share only `/`.

## Stack

- Vite 8 + React 19 + TypeScript 7 (pnpm)
- Plain CSS with `--inv-*` (invitation) and `--cfg-*` (builder) theme tokens (no CSS framework)
- `qrcode.react` for SVG QR codes (generated in the browser, no external QR API)
- Prisma 5.22 + PostgreSQL 15+ (`/api/invitation`: Vercel Node function in production, Vite dev middleware locally)
- Vitest + Testing Library (unit), Playwright (e2e, Chromium, 390×844 mobile / 1440×1000 desktop)
- Vercel deploy: static SPA + `/api/invitation` serverless function

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:5173 (invitation) and /config
```

Without a database the app still works: `/config` loads the seed and saves to `localStorage`.

### Local PostgreSQL (optional, shared persistence)

1. Copy `.env.example` to `.env` (defaults point to `localhost:55433`).
2. Start PostgreSQL 15 (`docker-compose.yml`) and apply migrations:

   ```bash
   pnpm db:up            # docker compose up -d
   pnpm prisma:deploy    # prisma migrate deploy (uses DATABASE_URL / DIRECT_URL)
   ```

3. Restart `pnpm dev`. `GET /api/invitation` returns `{ "configured": true }` and `/config` shows the shared PostgreSQL source.

Other scripts:

```bash
pnpm build          # tsc --noEmit && vite build
pnpm preview        # serve dist/
pnpm test           # Vitest unit suite
pnpm exec playwright install chromium
pnpm test:e2e       # Playwright e2e; starts vite on port 4173
pnpm prisma:generate
pnpm prisma:migrate # prisma migrate dev (create new migrations)
pnpm prisma:studio
pnpm db:down
```

## Invitation sections

Cover with countdown, "Para ti" dedication, family/padrinos, when (countdown + Google Calendar link), where (venues with keyless Google Maps embeds + "Cómo llegar"), itinerary, dress code + palette, "Palabras", gallery carousel, informative RSVP (no capture buttons), collaborative album QR, gift table + bank details accordion, access pass QR + code, background music toggle and footer.

Empty optional sections are hidden automatically. Sections are stored in `src/data/seed.ts`; the same data is editable at `/config`.

### Envelope opening

When `theme.envelope = 'con-sobre'` (default), the invitation opens with a wax-seal envelope animation: tap the seal → flap lifts, letter rises, seal pops and fades. Under `prefers-reduced-motion` the animation is instant.

### Builder (`/config`) — visual reference parity

- **Desktop (≥1024px)**: two-column layout; left form in a paper card, right a sticky phone frame (`--bld-phone-h` clamped 430–660px) showing the live invitation.
- **Mobile (<1024px)**: single column; "Vista previa" button opens the same phone frame in a bottom sheet with Escape/backdrop/focus handling.
- Hero: serif italic "Diseña tu invitación".
- Design pickers (horizontal scroll → grid on ≥640px): templates (3), palettes (6), custom colors (5 native color inputs), typography (3), paper textures (5), envelope (2 SVG illustrations).
- Check badge pop-in on selection; live preview updates instantly.
- Core event fields: event name (auto-derives monogram), event type, invitation title, date/time (split icons), place name + optional collapsible address (auto-syncs `mapQuery`), cover photo uploader (0/10, compressed, removable), guest message.
- Empty preview state: eye icon + "Completa los detalles del evento…" + missing items list when name, title or date are missing.
- Footer notes always visible: "Cada invitado verá su propio nombre aquí…" and "Vista previa · La invitación final puede variar ligeramente."
- Replay button replays the envelope opening inside the preview.
- Guided mode ("Guíame paso a paso"): 3 steps (essentials → design → photos/message) with progress bar, stepper, back/next/exit.
- Advanced accordion: legacy sections (event, theme tokens, family, venues, itinerary, dress code, gallery, RSVP, gifts, album, pass, music).
- Sticky actions bar: dirty indicator, save status, primary save button, mobile preview button.
- Data tools: export/import JSON, reset to seed with confirmation.

## Data and persistence

- **Document**: one `InvitationConfig` (event, theme tokens, family, venues, itinerary, dress code, gallery, RSVP, gifts, album, access pass, music and cover photos) drives both `/` and `/config`.
- **Default (no `DATABASE_URL`)**: `/config` loads the seed and saves to `localStorage` under `cumple.invitation.v1`. `/api/invitation` reports `{ configured: false }` and writes fall back to the browser; the seed fallback always works.
- **Shared store (PostgreSQL + Prisma)**: `api/invitation.ts` exposes `GET`/`PUT /api/invitation` backed by `server/invitations.ts` (Prisma 5.22, single row `id = 'default'` in `"Invitation"`). `data` (`jsonb`) stores the full document; `honoreeName`, `motive`, `eventType` and `eventDateTime` are queryable metadata columns. `PUT` validates the document and enforces a 4 MB limit; responses are `Cache-Control: no-store` and errors are generic (details only logged server-side). If the stored document is invalid, `GET` returns `config: null` with `warning: 'invalid_stored_config'` and the client falls back to the seed.
- **Client behavior** (`src/lib/repo.ts`): loads the shared document when configured; a valid shared document is shown as “PostgreSQL (compartido)”. If the shared API fails and no shared data was ever loaded, `/config` keeps local data or the seed and shows a notice; a network failure while saving shared data throws a clear error instead of silently saving only locally. When the API is not configured, saves go to `localStorage` as before.
- **Schema and migrations**: `prisma/schema.prisma`, `prisma/migrations/20261223000000_init` and `prisma/migrations/20261223000100_invitation_rls`. The RLS migration enables row level security on `"Invitation"` with no public policies, so Supabase `anon`/`authenticated` roles cannot read or write the table directly; Prisma connects as the table owner/service role.
- **Fallbacks**: invalid stored data (local or shared) or an unreachable API falls back to the seed with a notice.

### Local PostgreSQL

```bash
cp .env.example .env   # DATABASE_URL + DIRECT_URL → localhost:55433/cumple_local_db
pnpm db:up             # postgres:15-alpine on port 55433 (docker-compose.yml)
pnpm prisma:deploy     # applies migrations (including RLS)
```

Restart `pnpm dev` afterwards; `/api/invitation` is served by the Vite dev middleware using the same handler as Vercel.

### Managed Postgres / Supabase

1. Create a PostgreSQL 15+ database (Supabase project or any managed provider).
2. Set `DATABASE_URL` (pooled connection, e.g. Supabase pooler port 6543 with `?pgbouncer=true&connection_limit=1`) and `DIRECT_URL` (direct connection, port 5432) in `.env` and in Vercel.
3. Apply migrations against the direct connection: `pnpm prisma:deploy`.
4. `/config` will show “PostgreSQL (compartido)” as the data source after the first save.

> v1 security note: `/config` has no authentication and `PUT /api/invitation` accepts writes from anyone who finds the endpoint. Treat both as an unlisted admin surface and add authentication (or a write token) before exposing the invitation to a wider audience or adding multi-user editing.

## Deploying to Vercel

1. Push the repository to GitHub/GitLab (human decision; no remote is configured in this workspace).
2. In Vercel, import the repo with:
   - Framework preset: **Vite**
   - Build command: `pnpm build`
   - Output directory: `dist`
   - Install command: `pnpm install`
3. Add PostgreSQL env vars in **Project → Settings → Environment Variables** for Production (and Preview if desired):
   - `DATABASE_URL`: pooled Postgres connection string (runtime queries).
   - `DIRECT_URL`: direct Postgres connection string (migrations).
   `postinstall` runs `prisma generate`; run `pnpm prisma:deploy` against the production database once before the first save.
4. `vercel.json` rewrites every path except `/api/*` to `/index.html`, so `/config` works on refresh while `/api/invitation` reaches the Node function.

Share the production root URL (`https://<your-domain>/`) with guests, e.g. a plain WhatsApp message:

```text
¡Estás invitado! Aquí tienes mi invitación: https://<your-domain>/
```

Do not share `/config`.

## Replacing placeholder content

The seed ships with placeholder content under `public/` and `/config` defaults:

- **Gallery**: `public/gallery/gallery-{1..4}.svg` — replace with real photos and update the gallery items (URLs and alt text) in `/config`; use `/gallery/<file>` for local files or an `https://` link.
- **Music**: `public/audio/music.wav` (generated 6-second chime loop) — replace with your track and set the URL in `/config`.
- **Event data**: names, dates, venues, maps, dress code, gifts, album URL, access code, RSVP text — all editable in `/config`, then **Guardar invitación**.
- **Maps**: embeds use keyless `https://maps.google.com/maps?q=<query>&output=embed`. Set `mapQuery` precisely; add `mapUrl` for a custom directions link.
- **QR codes**: generated from the album URL and the access pass (uses `qrValue` if set, otherwise the site origin `/`). A single shared pass QR is intentional; there is no per-guest code in v1.
- **Document metadata**: `index.html` sets Spanish defaults; the invitation view updates the title/description from the event data.

## Tests

`pnpm test:e2e` levanta Vite en modo local forzado (`CUMPLE_E2E_LOCAL=1`): aunque tengas `.env` con `DATABASE_URL`, los e2e no tocan Postgres y prueban el fallback `localStorage`/seed.

- Unit (`tests/unit/`): date/countdown formatting, Google Calendar URL, validation and structural guards, theme token mapping + WCAG contrast warnings, palette/typography/custom color helpers, cover photos/optional address/image source, persistence (API fetch mock, local/seed fallback, shared Postgres source, server errors), `/api/invitation` handler (200/400/405/413/500/503, string/stream bodies), error-focus mapping, theme token editor, QR code, gallery, gifts accordion.
- E2E (`e2e/`): invitation sections, countdown tick, maps, calendar link, gallery keyboard/buttons, bank accordion, QRs and pass code, music toggle, reduced motion, no horizontal overflow at 360/390/430; configuration save → invitation reflection, add/remove family entries, invalid URL blocking with inline + summary errors (and clickable summary focus), JSON export/import round-trip, invalid imports, reset confirmation; builder: desktop two-column with live preview, design pickers updating preview with check badges, empty state with missing items, envelope replay, guided 3-step flow, venue address toggle + mapQuery sync, cover photo upload/list/remove, error summary opens advanced accordion, "Sin sobre" removes envelope on public view, mobile preview sheet with Escape/backdrop/focus handling.

## Known limitations (v1)

- No authentication on `/config` or on writes to `/api/invitation` (see security note above).
- RSVP is informative only: no form, no attendance capture.
- Single event and single shared access pass; multi-event/per-guest passes are out of scope.
- Google Fonts load from the network; system serif/sans fallbacks apply offline.
- Placeholder photos and audio must be swapped with real assets before sharing publicly.
