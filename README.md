# Birthday Invitation — Digital Invitation & Configuration

Mobile-first digital birthday invitation (Spanish UI, ivory & gold by default) with two routes driven by one data document:

| Route | Purpose |
| --- | --- |
| `/` | Public, shareable invitation rendered from the event data. |
| `/config` | Form with every piece of invitation data, validation, JSON export/import and reset. |

The invitation has no link to `/config`; share only `/`.

## Stack

- Vite 8 + React 19 + TypeScript 7 (pnpm)
- Plain CSS with `--inv-*` theme tokens (no CSS framework)
- `qrcode.react` for SVG QR codes (generated in the browser, no external QR API)
- `@supabase/supabase-js` (optional shared persistence)
- Vitest + Testing Library (unit), Playwright (e2e, Chromium, 390×844)
- Vercel static deploy with SPA rewrite

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:5173 (invitation) and /config
```

Other scripts:

```bash
pnpm build        # tsc --noEmit && vite build
pnpm preview      # serve dist/
pnpm test         # Vitest unit suite
pnpm exec playwright install chromium
pnpm test:e2e     # Playwright e2e; starts vite on port 4173
```

## Invitation sections

Cover with countdown, "Para ti" dedication, family/padrinos, when (countdown + Google Calendar link), where (venues with keyless Google Maps embeds + "Cómo llegar"), itinerary, dress code + palette, "Palabras", gallery carousel, informative RSVP (no capture buttons), collaborative album QR, gift table + bank details accordion, access pass QR + code, background music toggle and footer.

Empty optional sections are hidden automatically. Sections are stored in `src/data/seed.ts`; the same data is editable at `/config`.

## Data and persistence

- **Default (no env vars)**: `/config` loads the seed and saves to `localStorage` under `cumple.invitation.v1`. This is a local preview only: other devices keep seeing the seed.
- **Shared store (Supabase)**: when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set, `/` and `/config` read/write the single row `id = 'default'` in `public.invitations`. Invalid stored data or network errors fall back to the seed and show a notice in `/config`.
- **Seed fallback**: if nothing is stored, or stored data fails validation, the placeholder data is shown.

### Enabling Supabase (optional)

1. Create a Supabase project.
2. Open the SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql). It creates `public.invitations` with RLS: public read, and insert/update limited to `id = 'default'`.
3. Copy `.env.example` to `.env` and fill:

   ```env
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon public key>
   ```

4. Restart `pnpm dev`. `/config` will show "Supabase (compartido)" as the data source.

> v1 security note: `/config` has no authentication and writes use the anon key restricted to the single `default` row. Anyone with the `/config` URL can edit the invitation. Treat `/config` as an unlisted admin page and move to authenticated writes before a multi-user stage.

## Deploying to Vercel

1. Push the repository to GitHub/GitLab (human decision; no remote is configured in this workspace).
2. In Vercel, import the repo with:
   - Framework preset: **Vite**
   - Build command: `pnpm build`
   - Output directory: `dist`
   - Install command: `pnpm install`
3. If you enabled Supabase, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project → Settings → Environment Variables** for Production (and Preview if desired), then redeploy.
4. `vercel.json` rewrites all paths to `/index.html` so `/config` works on refresh.

Share the production root URL (`https://<your-domain>/`) with guests, e.g. a plain WhatsApp message:

```text
¡Estás invitado! Aquí tienes mi invitación: https://<your-domain>/
```

Do not share `/config`.

## Replacing placeholder content

The seed ships with placeholder content under `public/` and `/config` defaults:

- **Gallery**: `public/gallery/gallery-{1..4}.svg` — replace with real photos and update the gallery items (URLs and alt text) in `/config`; use `/gallery/<file>` for local files or an `https://` link.
- **Music**: `public/audio/music.wav` (generated 6-second chime loop) — replace with your track and set the URL in `/config`.
- **Event data**: names, dates, venues, maps, dress code, gifts, album URL, access code, RSVP text — all editable in `/config`, then **Guardar cambios**.
- **Maps**: embeds use keyless `https://maps.google.com/maps?q=<query>&output=embed`. Set `mapQuery` precisely; add `mapUrl` for a custom directions link.
- **QR codes**: generated from the album URL and the access pass (uses `qrValue` if set, otherwise the site origin `/`). A single shared pass QR is intentional; there is no per-guest code in v1.
- **Document metadata**: `index.html` sets Spanish defaults; the invitation view updates the title/description from the event data.

## Tests

- Unit (`tests/unit/`): date/countdown formatting, Google Calendar URL, validation and structural guards, theme token mapping + WCAG contrast warnings, persistence (seed/local/Supabase mock/fallback), QR code, gallery, gifts accordion.
- E2E (`e2e/`): invitation sections, countdown tick, maps, calendar link, gallery keyboard/buttons, bank accordion, QRs and pass code, music toggle, reduced motion, no horizontal overflow at 360/390/430; configuration save → invitation reflection, add/remove family entries, invalid URL blocking with inline + summary errors, JSON export/import round-trip, invalid imports, reset confirmation.

## Known limitations (v1)

- No authentication on `/config` (see security note above).
- RSVP is informative only: no form, no attendance capture.
- Single event and single shared access pass; multi-event/per-guest passes are out of scope.
- Google Fonts load from the network; system serif/sans fallbacks apply offline.
- Placeholder photos and audio must be swapped with real assets before sharing publicly.
