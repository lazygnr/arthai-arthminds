# Arth AI — Premium Polish V1

This is a very large scope. To ship meaningful quality instead of thin coverage, I'll work in focused waves. Each wave is self-contained, ships something you can feel, and doesn't destabilize what already works. Pick the order or say "all in order" and I'll roll through them.

## Wave 1 — Design system reset (foundation for everything else)
The single highest-leverage change. Without this, later polish won't compound.
- Tighten `index.css` tokens: calmer background, refined surface layers, hairline borders, one accent (electric blue), one warm text hierarchy
- Typography scale: display / title / body / mono, generous line-height, readable measure (65–75ch)
- Spacing scale + container widths for reading, chat, dashboard
- Remove decorative gradients and heavy glass; keep glass as accent only
- Motion tokens: durations, easings, `prefers-reduced-motion` respected globally
- Focus ring, selection color, scrollbar polish

## Wave 2 — App shell + Dashboard
Make the post-login moment feel like a workspace, not a marketing page.
- Refined sidebar: quieter labels, better active state, collapsed density
- Header: greeting-aware time chip, Arth ID handle, command hint (⌘K placeholder)
- New Dashboard: "Good morning, {name}", Today's Focus, Continue Learning, Recent Notes, Recent Documents, Recent Chats, Streak strip, Career progress — one calm column with restrained cards, not a grid of tiles

## Wave 3 — Arth AI chat reading experience
- Wider reading column, better paragraph rhythm, refined markdown (headings, lists, quotes, tables, callouts, code with syntax highlight + collapse, KaTeX math)
- Message actions: copy, regenerate, pin
- Conversation list: search, rename, pin, delete, group by recency
- Streaming polish + subtle typing shimmer (AI Elements)

## Wave 4 — Notes
- Distraction-free editor, minimal floating toolbar, autosave indicator, keyboard shortcuts, pinned + favorites + recently edited, folder/subject sidebar, backlinks (simple `[[title]]`)

## Wave 5 — Timer
- Visual focus modes (ice cube, bonfire, tree, sunrise, hourglass, candle, ring, tide)
- Ambient audio toggle, today's goal, session summary, streak insights (hours, topics, notes, docs), GitHub-style heatmap

## Wave 6 — Landing page distillation
- Cut sections that don't answer: What / Why / Can do / Trust / Start
- Reduce animations and gradients, tighten hero, keep the interactive chat preview but calmer

## Wave 7 — Trust, Security, Accessibility pass
- Trust Center index page linking Privacy, Terms, Cookies, Responsible AI, Security, Transparency, Contact, Roadmap, Founders
- Security headers via `index.html` meta (CSP where feasible client-side), input validation with zod on all forms, confirm RLS coverage on existing tables
- A11y: focus-visible everywhere, ARIA on icon buttons, reduced-motion, scalable text, contrast audit

## Waves I will NOT do unless you ask
- PDF Intelligence, Mind Maps, Career Hub, Admin analytics/moderation/waitlist/feature-flags, 2FA, device sessions, virus scanning, offline PWA — these are new product surfaces, not polish, and each is multi-day work. Say the word and I'll plan them separately.

## Suggested order
Wave 1 → 2 → 3 → 4 → 6 → 5 → 7. Waves 1–3 give you 80% of the "feels premium" delta.

## Technical notes
- No schema changes required for waves 1–6. Wave 3 pin/rename needs a small `conversations` table if not present — I'll check first and migrate only if needed.
- Uses existing shadcn + Tailwind tokens; no new heavy deps beyond `react-syntax-highlighter` and `katex` for chat (wave 3).
- All work stays in `src/`; auto-generated Supabase files untouched.

Reply with the wave order (e.g. "1, 2, 3" or "all in order"), or tell me to start with Wave 1 now.
