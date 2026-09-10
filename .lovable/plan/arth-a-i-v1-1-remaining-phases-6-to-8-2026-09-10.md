# Arth A.I V1.1 — Remaining Phases (6 to 8)

Done so far: PDF Intelligence (upload, viewer, analysis, chat, highlights), Mind Maps, Knowledge Graph, Career Hub (tracks, roadmaps, AI plans, SIP/EMI calculators). Still open: finance news, jobs, resume and interview prep, and final integration.

## Phase 6 — Commerce & Finance News (`/app/news`)
Replace the "Commerce News" placeholder with a real briefing page.
- A `news-digest` edge function that fetches a few reputable Indian business RSS feeds (Economic Times markets, Moneycontrol, RBI/SEBI press releases) server-side, so no fabricated headlines ever appear
- Arth summarises each item in plain student language with a "why this matters for a commerce student" line, via the existing AI gateway
- Category chips (Markets, Economy, Policy, Corporate), cached daily digest so repeat visits are instant and cheap
- Graceful fallback if a feed is unreachable: show what loaded, never invent news

## Phase 6b — Jobs, Resume and Interview Prep (inside Career Hub)
- Jobs board: curated, clearly-labelled exam and vacancy trackers (ICAI, ICSI, bank exams, internships) with links out, stored in a small table so they stay editable
- Resume builder: a clean one-page template that pulls the student's Arth ID profile (name, degree, goal, skills), renders a print-ready PDF via the browser, and stores the draft
- Interview prep: pick a path, Arth generates 10 likely questions with model answer frameworks, plus a mock-answer mode that gives feedback on the student's own answer

## Phase 7 — Cross-feature integration pass
- Dashboard "Today's Focus" can pull the day's news digest and the active career plan step
- News items and interview answers get "Save to Notes"
- Knowledge Graph optionally includes concepts from saved news notes
- Final sweep: no em dashes in visible text, consistent empty/loading/error states, mobile check on all new pages

## Technical notes
- New tables (`job_listings`, `resume_drafts`) get RLS + GRANTs; news digest is cached in a small table to limit RSS/AI calls
- One new edge function (`news-digest`); resume/interview reuse the existing `chat` function
- Authentication, onboarding and existing pages untouched

Order: Phase 6 news first, then 6b jobs/resume/interview, then 7. Say "go" and I start with news.
