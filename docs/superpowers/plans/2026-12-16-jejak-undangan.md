# Jejak Undangan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Open-source web app where couples compose an animated wedding invitation from configurable blocks, share per-guest links, and collect RSVPs, wishes and check-ins.

**Architecture:** Next.js 16 App Router. An invitation is a Puck `Data` document (`content` = ordered blocks, `root.props` = theme). The same block components render inside the Puck editor and on the public page. All persistence goes through one `Store` interface with two drivers: `local` (JSON file, default for dev and demo) and `supabase` (production). Animations are Motion presets wrapped in one `<Reveal>` component.

**Tech Stack:** next 16.5, react 19.3, @puckeditor/core 0.24, motion 15, tailwindcss 4.3, @supabase/supabase-js 2 + @supabase/ssr, zod 4, nanoid, qrcode, html5-qrcode, vitest.

**Spec:** `docs/superpowers/specs/2026-12-16-jejak-undangan-design.md`

## Global Constraints

- Open source (MIT), free; no payment code.
- Every published invitation shows a watermark linking to `NEXT_PUBLIC_WATERMARK_URL` (default `https://jejakzaidan.vercel.app`); the renderer appends it if a document lacks it, and the editor cannot delete it.
- Wedding only in v1; `invitations.event_type` exists with value `wedding`.
- UI copy in Indonesian first, English available for invitation default texts.
- Animations use transform/opacity only and respect `prefers-reduced-motion`.
- Guests can write RSVPs and wishes; they can never read other guests' phone numbers.
- WhatsApp sending uses `https://wa.me/<number>?text=` links, one guest at a time.
- Visual quality bar: no generic AI look. Real typography pairs, hand-tuned spacing, ornaments drawn as SVG, Indonesian copy that sounds human.

## Review Focus

1. Unknown or missing `?to=` guest code: page renders with generic greeting, no crash.
2. Block with empty optional props (no photos, no video, one event only): block hides its empty parts instead of showing broken boxes.
3. Phone numbers in CSV in mixed formats (`0812…`, `+62 812-…`, `62812…`): normalised to `62812…` for wa.me.
4. Duplicate slug on create/rename: rejected with a clear message.
5. Opening an invitation on a small phone (360px) with music blocked by autoplay policy: music starts on the envelope tap, page still usable if audio fails.

---

### Task 1: Foundation (deps, tooling, theme, motion)

**Files:** `package.json`, `vitest.config.ts`, `src/theme/{types.ts,presets.ts,css.ts}`, `src/motion/Reveal.tsx`, `src/app/globals.css`, `src/app/layout.tsx`
**Produces:** `type Theme = { palette: {bg,surface,ink,muted,accent,accentInk}; fonts: {display, body, script}; ornament: OrnamentId; radius: number; transition: RevealPreset }`; `themeToCssVars(t: Theme): Record<string,string>`; `type RevealPreset = 'none'|'fade'|'fade-up'|'zoom'|'slide-left'|'slide-right'|'blur'|'mask-up'`; `<Reveal preset delay duration stagger as>`.
- [ ] Test `themeToCssVars` maps every palette key to `--c-<key>` and fonts to `--f-<key>`.
- [ ] Implement; install deps; `npm test` passes; commit.

### Task 2: Store interface + local driver

**Files:** `src/store/types.ts`, `src/store/local.ts`, `src/store/index.ts`, `src/lib/{slug.ts,phone.ts,csv.ts,wa.ts}`, tests under `src/**/*.test.ts`
**Produces:**
`interface Store { listInvitations(ownerId); getInvitation(id); getBySlug(slug); createInvitation({ownerId,title,slug,templateId}); saveDocument(id, doc: InvitationDoc); setPublished(id, bool); renameSlug(id, slug); listGuests(invId); addGuests(invId, GuestInput[]); getGuestByCode(invId, code); markOpened(guestId); checkIn(invId, qrToken); createRsvp(invId, RsvpInput); listRsvps(invId); createWish(invId, WishInput); listWishes(invId, {includeHidden}); setWishHidden(id, bool); stats(invId) }`
`normalizePhone(s): string|null`, `parseGuestCsv(text): GuestInput[]`, `waLink(phone, message): string`, `fillTemplate(tpl, vars)`, `slugify(s)`.
- [ ] Tests: phone formats (Review Focus 3), CSV with header/no header/quoted commas, duplicate slug throws `SlugTakenError` (RF4), checkIn twice keeps first time, unknown guest code returns null (RF1).
- [ ] Implement local driver writing `.data/db.json` atomically; commit.

### Task 3: Block system + 19 blocks

**Files:** `src/blocks/registry.ts`, `src/blocks/common.ts`, `src/blocks/<Name>.tsx` per block, `src/blocks/ornaments.tsx`
**Produces:** Puck `Config` `puckConfig`; `commonFields` (style: background, tone, padding, align; animation: preset, delay, duration); `RenderContext` via React context `{guestName, invitation, mode:'edit'|'live'}`.
Blocks: Cover(envelope|book|curtain), Music, Hero(video|photo), Quote, Countdown, Couple, Events(n sessions + calendar), Gallery(grid|carousel|masonry + lightbox), Gift(accounts, qris, address), Rsvp, Wishes(list|bubbles), BottomNav, LoveStory, LiveStream, DressCode, AlsoInviting, Video, Text, Divider, Watermark.
- [ ] Test: every registry entry renders with its `defaultProps` and with all optional fields empty without throwing (RF2).
- [ ] Implement; commit.

### Task 4: Templates

**Files:** `src/templates/{index.ts,klasik-cat-air.ts,rustic.ts,modern.ts}`
**Produces:** `templates: {id,name,theme,doc:InvitationDoc,thumbnail}[]`
- [ ] Test: each template doc only uses registered block types and ends with Watermark.
- [ ] Implement; commit.

### Task 5: Public invitation page

**Files:** `src/app/[slug]/page.tsx`, `src/app/[slug]/opengraph-image.tsx`, `src/components/InvitationRenderer.tsx`, `src/app/api/rsvp/route.ts`, `src/app/api/wishes/route.ts`
**Consumes:** Store, puckConfig, templates. Envelope gate locks scroll until opened; music starts on that tap (RF5).
- [ ] Verify with dev server + browser at 360px and 1280px; RSVP and wish posts persist; commit.

### Task 6: Auth, dashboard, editor

**Files:** `src/lib/auth.ts`, `src/app/masuk/page.tsx`, `src/app/dasbor/page.tsx`, `src/app/edit/[id]/page.tsx`, `src/app/edit/[id]/Editor.tsx`, `src/app/actions.ts`
**Produces:** `getCurrentUser(): Promise<User|null>` (local driver: single demo user).
- [ ] Verify: create from template, add/remove/reorder blocks, change theme, save, publish, open live page; commit.

### Task 7: Guests, WhatsApp, QR, responses, check-in

**Files:** `src/app/edit/[id]/tamu/*`, `src/app/edit/[id]/respon/*`, `src/app/checkin/[id]/*`
- [ ] Verify: CSV import, per-guest link shows name, wa.me link correct, QR downloads, scanner page records check-in, wishes hide/unhide, CSV export; commit.

### Task 8: Supabase driver + migration + docs

**Files:** `supabase/migrations/0001_init.sql` (tables + RLS), `src/store/supabase.ts`, `src/proxy.ts` (session refresh), `README.md`, `.env.example`, `LICENSE`
- [ ] Typecheck passes; RLS denies anon select on `guests.phone`; README explains both drivers; commit.

### Task 9: Landing page + polish pass

**Files:** `src/app/page.tsx`, shared UI
- [ ] Visual review of every screen at 360px and 1280px; lint, typecheck, test, build all green; commit.
