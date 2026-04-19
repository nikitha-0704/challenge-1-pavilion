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

## Docker / Google Cloud Run

`next.config.ts` uses `output: "standalone"`. Build and run locally:

```bash
docker build -t pavilion .
docker run --rm -p 8080:3000 -e PORT=3000 -e GEMINI_API_KEY=your_key pavilion
```

Example: build with Cloud Build and deploy to Cloud Run (replace project / region / repo):

```bash
gcloud builds submit --tag REGION-docker.pkg.dev/PROJECT/REPO/pavilion:latest .
gcloud run deploy pavilion \
  --image REGION-docker.pkg.dev/PROJECT/REPO/pavilion:latest \
  --region REGION \
  --allow-unauthenticated
```

Set **GEMINI_API_KEY** or **GOOGLE_API_KEY** on the service (or Secret Manager). Do not put keys in the Dockerfile.
