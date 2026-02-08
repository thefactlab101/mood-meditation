# Mood Meditation

Local-first mood check-ins with guided meditations. The app stores everything on-device using IndexedDB with a localStorage fallback. No backend required.

## Features
- Onboarding with privacy note and reminder toggle (UI-only).
- Mood check-in with slider, emotion chips, and optional note.
- Deterministic recommendation engine with a 10+ meditation library.
- Meditation player with Web Speech API narration, ambient audio, and animated visuals.
- Post-meditation reflection with before/after delta.
- Mood tracker with 7-day chart, emotion filters, streaks, and totals.
- Dark mode and mobile-first layout.

## Tech Stack
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS v4
- Zustand
- IndexedDB via `idb-keyval` with localStorage fallback
- Framer Motion

## Getting Started
```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Notes
- Ambient audio files are lightweight generated tones in `public/audio`.
- Narration uses `speechSynthesis`, which depends on your browser’s available voices.
- All data is stored locally in IndexedDB and localStorage.

## Roadmap
1. Real reminder scheduling (notifications + calendar prompts).
2. More meditation packs with seasonal and sleep-focused sessions.
3. Offline-first export/import and encrypted backups.
4. Adaptive recommendations using streaks, time of day, and outcomes.
5. Shareable session summaries and progress insights.
