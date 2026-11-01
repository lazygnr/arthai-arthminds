# Roadmap

## Cinematic showcase (previous task)
- [x] Replace chat preview + signup card with unified CinematicShowcase (laptop/phone device, 6 feature stages, Arth ID registration reveal)
- [ ] Final retest after bezel + done-on-manual fixes (desktop + mobile, cookie banner dismissed)

## Responsive design transformation (screenshot-referenced, staged)
- [ ] Stage 1: Design tokens to screenshot spec (#080D0D bg, #0D1313 surface, #111919 elevated, #1C2928 borders, #38C9C1 teal, #F1F4F4/#929B9B/#687272 text) + responsive app shell
- [ ] Stage 2: Desktop sidebar (collapsible) + mobile bottom nav (Home, Arth AI, Notes, Timer, Arth ID; teal active; safe-area insets); tablet intermediate
- [ ] Stage 3: Study Home, Arth AI chat, Notes, Timer refinement per screenshots
- [ ] Stage 4: Public landing page responsive refinement per screenshots
- [ ] Stage 5: Auth flows regression test + full breakpoint sweep (320/360/375/390/402/430, 768/1024, 1280/1440/1920) + production build
- Constraints: preserve auth, AI chat, notes, PDFs, mind maps, timer, routing, DB operations. No static mock data. No em dashes in UI text.
