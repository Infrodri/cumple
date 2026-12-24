# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Host / planner**: someone preparing a personal celebration (birthday, wedding, XV years, anniversary or similar) who wants a beautiful digital invitation without coding. They use `/config` from a laptop to design, preview, save and share; they may also review it from a phone.
- **Guest**: someone who receives the public `/` link, mostly on a phone, and needs to understand the event, open the invitation, check when/where, see the dress code and gift details, and find the album or access pass quickly.
- The host and guests share one event document; guests never see `/config`.

## Product Purpose

- Turn event data into a polished, shareable digital invitation served at `/`.
- Give the host a visual builder at `/config` that makes invitation design feel immediate: change a template, palette, typography, paper texture or envelope and see the invitation update live in a phone preview.
- Keep configuration approachable for non-technical hosts with a normal builder and a guided step-by-step mode, while preserving detailed controls for itinerary, family, gifts, music and other sections.
- Success means the host can design, preview, save and verify an invitation in one session, and a guest can open and navigate the final invitation on a phone without confusion.

## Positioning

- A single-page digital invitation paired with a live, phone-framed visual editor, rather than a static template gallery or a multi-page event platform.
- Brand-adapted, ceremony-minded craft: ivory paper, burgundy ink and gold details, with optional cover photo, paper texture and wax-seal envelope opening.
- One data document drives both the builder preview and the public invitation, so the preview is the real product, not a mockup.

## Operating Context

- Primary builder usage happens on desktop, where the form sits on the left and a sticky, scrollable phone preview sits on the right.
- Mobile hosts can edit and open the preview in a full-screen sheet; guests only use the public `/` page.
- Events are personal and mostly in Spanish-speaking contexts; all UI copy is Spanish. Technical artifacts and code stay in English.
- Persistence: PostgreSQL 15 via Prisma 5 exposed at `/api/invitation` (GET/PUT single row `id = 'default'` in `"Invitation"`, RLS enabled) when `DATABASE_URL` is configured; otherwise `localStorage` key `cumple.invitation.v1` with seed fallback.
- Deployment target is Vercel with SPA rewrite for `/config`.

## Capabilities and Constraints

- Public invitation sections: cover (with optional cover photos and wax-seal envelope opening), dedication, family/padrinos, when + countdown + calendar link, venues + keyless Google Maps embeds, itinerary, dress code + palette, closing words, gallery carousel, informative RSVP, collaborative album QR, gift table + bank accordion, access pass QR + code, background music toggle and footer.
- Empty optional sections are hidden.
- Builder capabilities: event name, event type, invitation title, date/time, place name with optional full address, up to 10 compressed cover photos, guest message, templates, color palettes, five custom colors (background, primary, accent, text, details), typography pairings, paper textures, envelope on/off, advanced token editing, guided mode, and an advanced accordion containing all detailed section editors.
- Data tools: save, JSON export, JSON import with structural guard and reset confirmation. Validation blocks save with inline errors and a summary.
- Constraints: no authentication on `/config` in v1; `/config` is never linked from `/`; RSVP is informative only; no per-guest personalized names or passes yet; image generation is not available in the workspace, so visuals must be authored in CSS/SVG and existing local assets.
- Technical stack is settled by the repo: Vite 8, React 19, TypeScript 7, pnpm, plain CSS, `qrcode.react`, Prisma 5.22 + PostgreSQL 15 (`/api/invitation`), Vitest and Playwright.

## Brand Commitments

- Spanish-facing invitation experience; warm, personal, celebratory voice.
- Existing ivory-and-gold invitation identity is the brand baseline; burgundy-and-gold is the approved alternate. The builder may adopt the reference flow and layout, but its accent language stays in the ivory/burgundy/gold family rather than copying the reference's purple.
- No AI attribution or “Co-Authored-By” in commits.
- Avoid linking `/config` from the public invitation.

## Evidence on Hand

- Existing app in `C:\dev\cumple` with seed data, placeholder gallery SVGs, a generated chime loop at `public/audio/music.wav`, and verified v1 tests.
- Reference builder screenshots supplied in the conversation: split desktop layout with live phone preview, visual design pickers, envelope options, event fields, cover-photo uploader, message, info note, guided-mode button and primary CTA.
- Missing and not to be fabricated: real host names/dates/venues, real photos, real music, real Postgres/Supabase credentials, real Vercel credentials, real guest list/personalization data.

## Product Principles

1. **The preview is the product**: every design or content edit should be visible in the live invitation preview without saving first.
2. **Approachability over configuration power**: common decisions are one tap away; detailed controls remain available under advanced settings.
3. **One source of truth**: the same invitation document feeds the builder preview and the public page; no parallel mock data.
4. **Celebration deserves craft**: motion and detail should feel intentional and calm, with a clear opening moment and reduced-motion support.
5. **Never lose the host's work**: saving is explicit and validated; destructive reset asks for confirmation; local/shared persistence state is always visible.

## Accessibility & Inclusion

- Mobile-first guest experience with 44px minimum interactive targets, visible focus rings and semantic labels.
- Reduced-motion preference must disable entrance/reveal, envelope opening and transition effects while keeping content immediately available.
- Color choices warn when text contrast falls below WCAG 4.5:1.
- Keyboard-friendly controls, native labels and `aria` state for pickers, guide steps, dialogs and validation errors.
