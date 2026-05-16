# Rosewood Living Profile

Hackathon demo for an AI-powered luxury hotel continuity system. The app shows how a guest's stay can become source-grounded staff memory, manager-approved outreach, personalized property recommendations, and a voice brief without bypassing discretion or consent.

## What It Does

- Captures consent-aware stay signals into a Living Profile substrate.
- Segments guests into Rosewood-style traveler buckets.
- Generates staff-facing role cards, timeline context, and recommendation drafts.
- Requires manager approval before guest-facing outreach is dispatched.
- Demonstrates refusal behavior for sensitive or non-surfaceable signals.
- Includes a polished Rosewood Living Profile pitch deck and judge runbook.

## Stack

- Next.js 15 App Router
- React 19 and TypeScript
- Tailwind CSS
- Temporal TypeScript SDK
- Anthropic SDK with deterministic fallbacks when no API key is present
- Vitest and Playwright

## Getting Started

Install dependencies:

```bash
npm install
```

Create local environment config:

```bash
cp .env.example .env
```

Run the app:

```bash
npm run dev
```

Open:

- Main dashboard: `http://localhost:3000`
- Judge runbook: `http://localhost:3000/demo`
- Rosewood Living Profile deck: `http://localhost:3000/rosewood-living-profile/index.html`

## Environment Variables

The app runs in demo mode without live API keys.

```bash
DATABASE_URL="file:./dev.db"
TEMPORAL_ADDRESS="localhost:7233"
ANTHROPIC_API_KEY=""
ANTHROPIC_MODEL="claude-haiku-4-5-20251001"
CLAUDE_AGENT_MODEL="haiku"
CLAUDE_AGENT_SDK_LIVE="1"
ELEVENLABS_API_KEY=""
ELEVENLABS_VOICE_ID=""
```

`ANTHROPIC_API_KEY` enables live structured AI calls. `ANTHROPIC_MODEL` defaults to the fastest Haiku path for the demo. The checkout/open-file path also records a bounded Claude Agent SDK memory triage signal using `CLAUDE_AGENT_MODEL=haiku`; set `CLAUDE_AGENT_SDK_LIVE="0"` to force deterministic agent output. Without a key, the app uses deterministic fallback responses. ElevenLabs integration is optional; the current voice path can fall back to generated demo audio.

## Temporal

Start Temporal locally:

```bash
docker compose up -d
```

Run the worker:

```bash
npm run worker
```

Temporal UI is available at `http://localhost:8233`.

## Scripts

```bash
npm run dev        # Start Next.js dev server
npm run build      # Build for production
npm run start      # Start production server
npm run worker     # Run Temporal worker
npm run db:seed    # Seed demo data
npm run test       # Run Vitest tests
npm run test:e2e   # Run Playwright tests
npm run typecheck  # Run TypeScript checks
```

## Project Notes

- Current demo state is file-backed in `.data/unreasonable-continuity.json`.
- Prisma schema exists, but the active demo path uses the local JSON store.
- Primary implementation notes live in `HANDOFF.md`.
- The canonical spec is `specs/UNREASONABLE_CONTINUITY_SPEC.md`.
