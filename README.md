# Challenge 1 — Pavilion (fan engagement)

Standalone Next.js app for **Build with AI** / live match fan OS: ball-scoped threads, tri-agent Gemini, crowd pulse, energy trail, keyboard navigation.

## Run

```bash
npm install
npm run dev
```

Open **http://localhost:3001**

## Environment (optional)

Create `.env.local`:

```env
GEMINI_API_KEY=your_key
```

Or `GOOGLE_API_KEY`. Without a key, tri-agent uses offline fallbacks.

## API

`POST /api/insights` — server-side Gemini JSON (poet, tactician, hype, pulse, bridge question).

## Build

```bash
npm run build
npm run start
```
