# Proposal: invitacion-cumple-v1

**Change:** `invitacion-cumple-v1`
**Date:** 2026-12-23
**Artifact store:** OpenSpec
**Session preflight:** interactive · openspec · auto-forecast PRs · review budget 800 lines

## Intent

Give a real birthday celebration an elegant, mobile-first digital invitation that can be shared as a public link. The invitation is a single scrolling page built from a data source: one view holds a configuration form with everything the invitation needs (event data, venues, family entries, QR, album link, etc.), and a second view renders the invitation itself from that data.

v1 ships as a static, hardcoded first version with those two links — configuration form and invitation view — and deploys to Vercel.

The visual direction is **ivory and gold** — the feel of a printed invitation card, elegant serif display + clean sans body — instead of the dark burgundy reference template.

## Why now

- The celebration needs its own functional page to share by WhatsApp, not a third-party template with someone else's data.
- Structuring the data as one source feeding two views (configuration form + invitation) from day one keeps the door open for the next stage: a multi-user platform where anyone can create their invitation with their own music and photos.

## Scope

### In scope — v1

**Two views (links):**
- `configuration form` — form with the data needed to build the invitation: event details, date and time, venues and addresses, family entries (add/remove), itinerary, dress code, gallery, gift info, album link, music, access pass.
- `invitation view` — the public invitation rendered from that data.

**Invitation sections (all from the reference, adapted to ivory & gold):**
1. **Cover + countdown** — name, celebration motive, event date, animated number flip countdown.
2. **Parents & padrinos** — ornamental cards; entries optional: add or remove any person/block if it does not apply.
3. **When & where** — ceremony and reception cards with address, map embed, and "Cómo llegar" link.
4. **Itinerary** — timeline of the celebration (time, title, optional detail).
5. **Dress code** — text plus color palette swatches.
6. **Gallery** — photo carousel/gallery.
7. **RSVP (informative)** — deadline text only; no response capture, no buttons.
8. **Gifts** — gift table link/info and bank details (expandable).
9. **Access pass** — a single shared QR for all guests, generated from the invitation data.
10. **Collaborative album QR** — the form receives the shared Google Photos/Drive album link; the invitation renders its QR.
11. **Background music** — audio playback with a mute/unmute control.

**Delivery:**
- Static frontend, hardcoded seed data, deployed to Vercel with a public link.
- No accounts. A lightweight shared store (Supabase) may back the configuration form when env keys are configured; the public invitation always renders from seed data without it (see `spec.md` §5).
- Target reference captured at `reference/target-reference.html` (structure, sections, interaction patterns, `--inv-*` tokens).

### Out of scope — v1 (deferred)

- Multi-user accounts, public sign-up, or a multi-event platform where each person fills their own invitation with their own music and photos.
- Direct photo upload from the invitation (album works through the Google Photos/Drive link + QR).
- RSVP response capture or guest lists.
- Per-guest access passes (v1 has one shared QR for everyone).
- Payment processing or gift transactions.
- Admin backend / database persistence.

## Decisions (from product rounds)

| Topic | Decision |
| --- | --- |
| Event | Real birthday celebration (single event) |
| Audience / form factor | Mobile-first; phone is the primary canvas |
| Visual direction | Ivory & gold, printed-invitation feel; no dark burgundy background |
| Invitation copy language | Spanish (event audience) |
| Configuration | Form + data view + invitation view, driven by one data model |
| Family blocks | Optional: add or remove entries when someone is absent |
| Access pass | Single QR shared by all guests |
| Collaborative album | QR generated from a Google Photos/Drive shared album link |
| RSVP | Informative only — deadline text |
| Hosting | Vercel, public link |

## Success criteria

- A guest opening the public link on a phone (360–430px wide) can scroll the whole invitation with every section working: countdown ticks to the event date, maps open, gallery swipes, music toggles, QR codes render.
- Editing data in the configuration form updates what the invitation view shows.
- Deployed on Vercel with a public link ready to share on WhatsApp.
- Mobile quality floor: no horizontal scroll, readable contrast on ivory background, focus-visible states, reduced-motion respected, lazy-loaded heavy media.

## Risks & open questions

- **Real event data missing:** name, date/time, venues, itinerary, dress code palette, photos, and audio are not provided yet → build with placeholders and swap later.
- **Stack undecided:** decided in `sdd-design` (static site vs. small SPA/SSR framework) and how configuration persists without a backend for v1.
- **No-backend configuration:** the form→invitation data handoff for v1 (hardcoded seed, JSON export, or local storage) needs a concrete mechanism in design.
- **Media weight:** photos and background audio must be compressed/lazy-loaded to keep mobile loads fast.
- **Google Photos/Drive album link:** must be publicly shareable for the QR to work for guests.
- **QR generation:** needs a client-side or build-time library; the same generator can serve both the access pass and the album QR.

## Delivery note

Forecast: a single-page frontend with two views — expected to stay within the 800-line review budget per PR if split by view/section; chained PRs auto-applied if the forecast exceeds it. Work units and commit slices will be defined in `sdd-tasks`.
