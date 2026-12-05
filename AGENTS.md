# Arth A.I project rules

- The chat composer's Handoff Beam lives in `src/components/ui/handoff-beam.tsx` and voice recognition in `src/hooks/use-voice-input.ts` (Web Speech API, no backend changes). Why: the original supplied Handoff Beam source never arrived, so the beam was written to the user's four-state spec with a local teal/gold palette; keep these as the single chat voice/beam implementation.
- The Handoff Beam canvas needs an explicit width class (`w-full`): canvas is a replaced element, so `inset-x-0` alone does not stretch it. Why: an 80px-intrinsic beam was shipped before this was caught.
- Voice input must never auto-submit; transcription lands in the existing composer input for review, and the send button is disabled while listening. Why: explicit product rule from the voice-input spec.
- Keep the public product showcase isolated from authenticated feature logic; uploaded mobile captures are served through asset pointers while every preview action gates into the existing auth flow. Why: visitors may explore without a session, but demos must never perform fake product work.
