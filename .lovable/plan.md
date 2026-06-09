# Arth A.I — Premium Realism & Trust Enhancement Pack

This is a large multi-area upgrade. Below is the proposed scope, sequencing, and what will ship in each batch so you can approve or trim before I start building. Existing design language, navigation, and branding stay intact — this is additive polish + one new CMS surface (Blog).

---

## Batch 1 — Founders, About page & Logo system
- Upload the two attached photos as CDN assets (Gagan, Suhas).
- Add an **About** page (`/about`) with:
  - Founder's Letter block ("When we started Arth Ai…").
  - Two premium founder cards (glass surface, hairline border, soft elevation, hover lift) — photo, name, role (Founder & CAO / Co-Founder & CNM), LinkedIn icon link, short founder statement.
  - Arthitects grid kept unchanged below.
  - Credibility badge strip (Student First · Privacy Focused · Transparent AI · Built for Commerce Students).
- Wire `/about` into header + footer (Studio column already references About Arth Minds).
- **Emblem system**: lightweight `<Emblem />` component reused on Auth, Welcome, AI chat header, Trust Center, Memory, loading skeletons, empty states, notification bell, footer — used sparingly.

## Batch 2 — Arth A.I welcome experience
- On `ArthAI.tsx`, when there's no active conversation, render a centered emblem + welcome card:
  - Headline: "Welcome to Arth A.I" / "Your personal commerce mentor."
  - Full body copy from your brief (no mention of trial/beta).
  - Three quick-action buttons: **Create Arth ID** → `/auth`, **Continue as Guest** → starts ephemeral chat, **Learn More** → `/about`.
- Premium card styling matching current design tokens.

## Batch 3 — Consent & Trust UX on Auth
- Below Auth form: a Trust & Consent block with three controls:
  1. Required: "I agree to the Terms of Use and Privacy Policy" (submit disabled until checked).
  2. Optional: Personalization consent.
  3. Optional: Memory consent.
- Stored on the user profile (new columns `consent_personalization`, `consent_memory`) and mirrored in Settings so they can be toggled any time.
- Concise explainer line: "You remain in control of your information…"

## Batch 4 — Arth Timer evolution
- Add a focus visual theme switcher to the existing Timer page with 4 themes:
  - Ice Cube (SVG that melts via height/opacity over session %)
  - Bonfire (flame intensity by remaining %)
  - Goal Meter (horizontal progress toward daily focus minutes)
  - Minimal Ring (current minimalist ring as default)
- Persist chosen theme in `localStorage`. Display current time, remaining time, session type, focus streak, daily goal progress. Calm motion only.

## Batch 5 — Blog (Arth Minds Blog)
- Backend (Lovable Cloud):
  - `blog_posts` table (id, slug, title, excerpt, content_md, cover_url, tags[], category, author_id, status `draft|published`, published_at, reading_time, created_at, updated_at).
  - GRANTs + RLS: published rows readable by `anon` + `authenticated`; full CRUD only for users with `admin` role (existing `has_role` pattern; new `user_roles` table if not present).
  - Storage bucket `blog-covers` (public read).
- Frontend:
  - Public `/blog` index (editorial grid) + `/blog/:slug` reader page (markdown render, cover, tags, author, reading time, published date).
  - Admin `/admin/blog` (list + create/edit/delete, publish/unpublish) — gated by `admin` role.
  - Footer link added under a new "Resources" column.

## Batch 6 — Arth ID experience
- New `/me` page acting as the digital student identity card:
  - Large Arth ID card: `@username.arth`, avatar/emblem, verified pill, role line.
  - Sections: Study Statistics, Achievements (placeholder cards), Learning Preferences (links into Settings), Memory Controls (link to `/memory`), Career Goals.
- Linked from the user menu.

## Batch 7 — Realism touches
- Live date/time chip in AppShell topbar (updates every minute).
- Replace remaining spinners with skeletons on Notes, Memory, Dashboard.
- Human microcopy pass on empty states (Notes, Memory, Chat, Timer) using brand emblem.
- Realistic notification examples in the existing notification bell.

---

## Technical notes (for devs)
- New tables require explicit `GRANT` + RLS + policies in a fresh migration.
- Admin gating uses `app_role` enum + `user_roles` + `has_role(_user_id, _role)` security-definer function (per project rules). The first admin is seeded by you running an insert from the backend tools after rollout.
- All new pages SSR-friendly with proper `<h1>`, meta titles, semantic HTML.
- No new third-party deps beyond what's already in the project (uses `react-markdown` style render only if already installed; otherwise simple sanitized HTML for blog content).
- Founder photos uploaded via `lovable-assets` (no binaries committed).

---

## Open questions before I build
1. **Scope confirmation** — Ship all 7 batches in one pass, or land Batches 1–3 first and review before continuing?
2. **Blog editor** — Plain markdown textarea is fastest; a true rich-text editor (TipTap) adds ~1 extra dependency. Which do you want?
3. **First admin** — Should I make your account admin by email after the migration runs? If yes, share the email you log in with.
4. **Guest chat** — "Continue as Guest" on the welcome card: allow real AI responses without login (uses anon API), or just preview UI that prompts sign-up after one message?

Once you answer (or say "ship all, your call"), I'll start.
