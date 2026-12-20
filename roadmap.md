# Roadmap

## Cinematic showcase
- [x] Unified CinematicShowcase replacing chat preview + signup card (device mockup, 6 feature stages, Arth ID registration reveal)
- [x] Retested desktop + mobile; CTAs route to working auth

## Responsive design transformation (screenshot-referenced)
- [x] Stage 1: Tokens locked to spec (#080D0D bg, #0D1313 surface, #111919 elevated, #1C2928 borders, #38C9C1 teal, #F1F4F4/#929B9B text) in src/index.css
- [x] Stage 2: Shell verified + safe-area insets added; desktop sidebar and mobile bottom nav never shown together
- [x] Stage 3: Study Home (xl two-column focus + briefing), Arth AI chat height fix, Notes, Timer verified against reference
- [x] Stage 4: Landing responsive fixes (wrapping course labels, 320px nav, founder card nowrap overflow), em dashes removed from visible text
- [x] Stage 5: Auth regression checked (signup CTA, Google button, sign-in); breakpoint sweep 320-1920 clean; build OK

## Arth AI chat: voice input + Handoff Beam
- [x] Handoff Beam built from the user's spec at src/components/ui/handoff-beam.tsx (original supplied source never arrived; user approved building from description)
- [x] Voice input via Web Speech API at src/hooks/use-voice-input.ts; wired into ArthAI composer (mic button, listening row, sr-only status, beam states)
- [x] Verified: chat send/stream, beam idle/thinking visuals, mobile 390 overflow 0, mic denial handled, typecheck + lint + tests clean

## Interactive landing product showcase
- [x] Replace the scripted cinematic carousel with six selectable device previews and gated actions
- [x] Reuse available mobile screenshot captures; report missing desktop, PDF, and Mind Map captures
- [x] Verify desktop/mobile rendering, feature selection, signup gate, keyboard access, and auth links
