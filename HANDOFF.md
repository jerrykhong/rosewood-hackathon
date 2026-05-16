# Project Handoff — Rosewood Living Profile (Hackathon)

You're picking up a hackathon build mid-stream. Read this top to bottom before doing anything. Don't try to run anything until you've understood the state.

## What we're building

**Rosewood Living Profile** — a unified system for ultra-luxury hospitality (Rosewood Hotels) with two output surfaces sharing one substrate:

1. **Memory Engine** — per-guest Temporal-backed workflow. Checkout starts a long-running relationship workflow that survives crashes and restarts. Extracts memories from stay events, generates staff role cards, plays a voice brief, requires manager approval before any guest-facing outreach, then one-click dispatches.
2. **Recommendation Email** — 3-6 months after checkout, send a personalized concierge-tone email recommending 1-2 other Rosewood properties + a sample 3-5 day itinerary + soft offer. Same workflow per guest.

Both surfaces share a **Living Profile substrate**: comprehensive behavioral telemetry from a guest's stay, captured under explicit consent, sensitivity-tagged, filtered, and only ever surfaced through staff approval.

The hackathon problem statement is #3. Brand framing: Rosewood (DarkSide Hong Kong, Scarfes Bar London, Mayakoba, etc.). 8 guest archetypes seeded; hero is "Elena Marquez" (jazz/design collector, Hong Kong stay → London signal).

## Tech stack

- Next.js 15 App Router + TypeScript + Tailwind
- Temporal TypeScript SDK + docker-compose Temporal
- Anthropic Claude (using `@anthropic-ai/sdk` — installed) + `@anthropic-ai/claude-agent-sdk` (legacy, being phased out)
- Prisma schema exists but unused — current state lives in `.data/unreasonable-continuity.json`
- ElevenLabs (planned, currently synthesizes a sine wave as fallback)
- Vitest + Playwright

**Spec source:** `specs/UNREASONABLE_CONTINUITY_SPEC.md` — read this first. ~26KB, 22 sections. **Important: the spec is partially stale.** The unified framing below supersedes it; spec rewrite is on the to-do list.

## Important model defaults (non-negotiable for AI calls)

- Model: `claude-opus-4-7` exactly (no date suffix)
- Thinking: `thinking: {type: "adaptive"}` only (Opus 4.7 rejects `budget_tokens`, `temperature`, `top_p`, `top_k` — all return 400)
- Structured outputs: `client.messages.parse()` with Zod schemas via `zodOutputFormat` from `@anthropic-ai/sdk/helpers/zod`
- Streaming for `max_tokens > ~16000`
- **Skip prompt caching** — our system prompts are ~300-800 tokens, below the 4096-token minimum cacheable prefix on Opus 4.7. Cache markers would silently no-op.

## Privacy thesis (reframed — load-bearing)

Spec §14 currently says "we don't collect inferred behavior, surveillance-feeling sources, etc." We're **reframing this** because the new scope captures comprehensive behavioral telemetry.

**New thesis:** comprehensive capture *under consent* + sensitivity tagging + AI filtration + mandatory staff approval. Apple-style privacy for hospitality: collect what any luxury hotel already sees, treat it strictly, never surface without staff gate.

Three new `ConsentSetting` fields:
- `behavioralCapture` — opt-in for sensor/touchpad/movement data
- `crossPropertyMemory` — opt-in for shared CRM across properties
- `sensitiveSignals` — opt-in (extra gate) for late-night patterns, etc.

## The data layer (new)

Current: `StayNote` table (4 source types, ~3 sparse notes per guest).

Expanded: typed **`StayEvent`** model spanning ~12 source domains:

1. Pre-arrival (CRM/booking) — booking channel, room tier, party composition, dietary, mobility, special occasion
2. Arrival — mode of arrival, luggage, welcome amenity, language
3. In-room sensors — thermostat, lighting, DND state, mini-bar consumption, music
4. In-room touchpad — every screen visited, service requests, menu browse, items added/removed, help button presses
5. F&B — venue visits, wine selections, dish modifications, plate clearance, allergen incidents
6. Spa & wellness — treatments, practitioner requested by name, lingering time, fitness attendance
7. Concierge — recommendations requested, accepted vs declined, restaurants booked, tickets, personal shopping
8. Property movement (sensitive) — key card swipes, late-night returns, gym/pool/lounge access
9. Communications — inbound calls, outbound requests, app/WhatsApp messages, email, staff-recorded conversation notes
10. Post-stay — items left behind, final bill, departure tips, NPS
11. Cross-property — loyalty across Rosewood, booking attempts elsewhere, travel-advisor correspondence, guest-shared social posts
12. NEVER captured (or captured but never surfaced) — health beyond stated, relationship dynamics, political/sexual orientation/country-of-origin inferences

Each `StayEvent` carries: `domain`, `sourceType`, `sensitivityTag` (operational | personalized | sensitive | never_surface), `consentClass` (required | default_on | opt_in | opt_in_extra_gate), payload, timestamp.

## The 10-bucket segmentation (from business partner's brief)

6 attributes per guest → 1 of 10 buckets:
- `income_tier`: high ($200-500k HHI) / ultra ($500k+)
- `life_stage`: young_professional / established / elder_affluent
- `travel_party`: solo / couple / family / group
- `trip_motivation`: relaxation_wellness / culture_exploration / status_scene / adventure_nature
- `home_base`: major_metro / secondary_city / international_nonwestern
- `trip_pace`: slow_immersive / fast_curated

Buckets B01-B10 (e.g. B01 Young Power Couple, B02 Wellness Pilgrim, ..., B10 Next-Gen Inheritor). Brief specifies weighting: `income_tier` + `travel_party` are hard filters, `trip_motivation` is the primary differentiator, the rest are tiebreakers. Store top-2 bucket scores.

Each bucket maps to 3-4 top Rosewood properties. After bucket assignment, query "which properties do repeat guests in this bucket visit?" → rank by frequency → filter out the property they just stayed at → pick top 1-2 for the email recommendation.

Hero guest (Elena Marquez) maps to **B10 Next-Gen Inheritor** under this schema.

## The AI seams (7 total, all using `client.messages.parse()` + Zod)

| # | Seam | Input | Output (Zod schema) |
|---|---|---|---|
| 1 | `extractMemoryAndConstraints` | StayEvent[] for the stay, filtered by consent + sensitivity | `{ memories, serviceConstraints, rejectedInferences }` (spec §12 `ImplicitProfileExtraction`) |
| 2 | `proposeGesture` | Memory + program + guest bucket | `{ whyThisGuest, whyNow, memoryUsed, suggestedGesture, guestFacingCopy, staffOnlyNotes, riskFlags }` |
| 3 | `checkDiscretion` | Draft + sensitivity tags of memories | `{ verdict (PASS/PASS_WITH_NOTES/REQUIRES_REVIEW/BLOCK), whatMayFeelTooFamiliar, allowedSourcesUsed, blockedInferences, requiredStaffAction }` |
| 4 | `generateStaffBriefScript` | Draft + memories + constraints | `{ spokenScript, keyMemory, serviceConstraints, doNotSay, staffAction }` |
| 5 | `inferAttributes` (NEW) | StayEvent[] + booking | 6-attribute Living Profile object |
| 6 | `composeRecommendationEmail` (NEW) | Guest + bucket + 1-2 recommended properties + itinerary template | Email subject + body with concierge tone |
| Bucket classification | Deterministic function (~50 LOC) | 6 attributes | Top-2 bucket scores |

**All 7 share one helper** (`lib/server/ai/client.ts`) — `callStructured()` — that: tries the real Claude call → on missing `ANTHROPIC_API_KEY` or any error, falls back to deterministic seed values with a `console.warn`.

Constraints on AI outputs (in system prompts + Zod `.max()`):
- `memory.summary` ≤140 chars
- `draft.body` ≤240 chars
- `voiceBrief.script` ≤320 chars
- Banned words in guest-facing copy: "we saw", "we noticed", "we tracked", competitor names (Aman, Four Seasons, etc.), behavioral inference language
- Few-shot the current hardcoded values as tone exemplars

## The Temporal workflow (now load-bearing)

Today the worker exists (`temporal/worker.ts`, `temporal/workflows.ts`) but **API routes bypass it**. They mutate JSON directly.

After this scope:
- `/api/guests/:id/events/checkout` starts a real `GuestRelationshipWorkflow` via `client.workflow.start(...)`
- Workflow handles signals: `checkout`, `advanceQuietPeriod` (demo fast-forward), `consentChanged`, `programAvailable`, `bookingSignal`, `draftApproved`, `emailTimerFire`
- **The 3-6 month email timer is the canonical durable workflow moment** — `workflow.sleep("3-6mo or signal")` — finally proves the "checkout starts a long-running workflow" thesis literally
- Demo fast-forward signal unblocks the timer immediately for the 3-minute judge demo

## UI surfaces

Existing (extend, don't rebuild):
- `components/staff-dashboard.tsx` (~491 LOC) — guest selector, judging flow buttons, role cards, intelligence lanes, sidebar (discretion check, memories, dispatch, voice readiness, timeline)
- `/guest/[token]/page.tsx` — guest mobile preview
- `/demo/page.tsx` — runbook

New panels in dashboard:
- **Living Profile panel** — event stream (~15-20 seeded events for hero guest across 5 domains), bucket badge (B10), 6 attributes, sensitivity-tag legend (operational/personalized/sensitive dots)
- **Email Preview tab** — renders the 3-6-month future email Claude generated, with "would have sent (now blocked)" state when consent withdrawn
- **Discretion BLOCK demo button** — secondary action "Test discretion (try a blocked inference)" — deliberately attempts to surface a sensitive datapoint (e.g. late-night key swipes), shows the BLOCK verdict + visible refusal

Existing state polish (from prior design review):
- Color-coded discretion: PASS → moss, PASS_WITH_NOTES → brass, REQUIRES_REVIEW → wine/40, BLOCK → wine/70
- State icons (ShieldCheck / Info / AlertTriangle / LockKeyhole)
- Per-panel skeleton states (`animate-pulse`) during AI latency (1.5-3s)
- Loading copy: "Extracting relationship memory..." / "Composing source-grounded outreach..." / "Running discretion check..." / "Drafting staff brief script..."
- `aria-live="polite"` on the busy region
- `● Claude live` (brass) vs `○ Demo mode` (linen) header badge based on `aiMode` flag

## The 3-minute demo flow (target)

```
0:00-0:10  Open dashboard. Living Profile panel visible — ~15 events streaming.
           Bucket badge: B10 Next-Gen Inheritor. Hero claim: "fully sensed,
           consented, sensitivity-tagged."
0:10-0:25  Trigger Checkout. Real Claude extracts memory + constraints, filters
           4 rejected inferences. Skeleton → populate with 150ms fade.
0:25-0:40  Demo fast-forward. Scarfes opportunity created.
0:40-1:00  Generate Draft. Real Claude gesture proposal + discretion check.
           Color-coded PASS_WITH_NOTES (brass).
1:00-1:20  Voice brief plays (real cached MP3 if added, else sine wave).
1:20-1:40  Approve + Dispatch. Role cards routed.
1:40-2:00  Switch to Email Preview tab. Show the future 3-6mo email Claude
           generated — Scarfes recommendation + 3-day London itinerary + soft offer.
2:00-2:30  Privacy demo. Click BLOCK demo button. Discretion refuses to surface
           late-night key card data. Visible BLOCK in wine red.
2:30-3:00  Wrap. Thesis: comprehensive capture, consented, filtered, approved.
           Two output surfaces, one substrate.
```

## What's already done

- `@anthropic-ai/sdk@^0.96.0` installed in `package.json`
- TaskCreate list exists (tasks #1-8) tracking the AI client + 4 original seams + wiring + typecheck
- Existing 8 guest archetypes in `lib/server/seed-data.ts`
- Existing demo flow works end-to-end with hardcoded AI outputs
- Memory in `~/.claude/projects/-Users-jerry-Projects-ai-hotel/memory/` — 3 entries (project context, plan-before-implement feedback, segmentation brief)

## What's left to build (accepted scope, ordered)

1. **Privacy thesis rewrite** in spec §14 (15 min)
2. **3 new consent fields** + per-category retention policy (10 min schema)
3. **`StayEvent` model** + seed ~15-20 events for Elena Marquez across 5 domains (50 min)
4. **AI client helper** `lib/server/ai/client.ts` — singleton + `callStructured(schema, prompt, fallback)` (15 min)
5. **4 original AI seams** as separate files in `lib/server/ai/{extract-memory,propose-gesture,check-discretion,staff-brief}.ts` (60 min total)
6. **2 new AI seams** — `inferAttributes`, `composeRecommendationEmail` (90 min)
7. **Bucket classifier** deterministic function (~50 LOC, 30 min)
8. **Real Temporal `GuestRelationshipWorkflow`** with email timer + signals (90 min)
9. **Wire `/api/checkout` through Temporal client** (30 min)
10. **Wire AI seams into demo-engine** at 4 existing seams + add email-generation activity (60 min)
11. **In-process mutex** in `lib/server/store.ts` to fix concurrent-write race (5 min)
12. **Random hex guest tokens** instead of predictable strings (5 min)
13. **`dotenv/config` import** in `temporal/worker.ts` (2 min)
14. **Demo-mode badge** + `aiMode` flag on `/api/demo/state` (15 min)
15. **Living Profile dashboard panel** (45 min)
16. **Email Preview tab** (45 min)
17. **Discretion BLOCK demo button** (20 min)
18. **Color-coded discretion + state icons + skeletons + loading copy + fade-in + aria-live** (60 min total)
19. **Tests:** 11 new unit + workflow + E2E (30 min)
20. **Temporal UI** exposed at `:8233` in docker-compose (1 min)
21. **Privacy thesis doc + data domain map** for the pitch (40 min)

**Total CC effort: ~8-10 hours focused.**

## Deferred (TODOs, not for hackathon)

- Real Prisma+SQLite migration
- Real ElevenLabs cached MP3 (currently sine wave)
- Real email send (SendGrid/Postmark) — mock to `state.emails[]` for now
- Standalone itinerary AI seam (handled inline by `composeRecommendationEmail`)
- Claude fallback for bucket classifier ambiguous cases (deterministic covers 90%+)
- Guest-controlled Living Profile editor
- Real-time event stream tick-in animation
- Wire all non-checkout APIs through Temporal (W1 + W2 prove the thesis)
- API tests for the other 6 routes
- Real evals for AI seams
- Split `demo-engine.ts` into domain files (god-object debt)

## Open decisions waiting on Jerry

Jerry hasn't given final approval on:

1. Accept the 16-item accepted scope bundle from CEO review #2? (Default: YES)
2. Accept the 6-item deferred bundle? (Default: YES)
3. Sensitivity-reveal policy: sensitive-tagged events shown to manager role only, or to any dashboard viewer? (Default: manager only)
4. Multi-email tab UX: list with collapse, or tab-per-email? (Default: list with collapse)
5. Consent-withdrawn email status: "would have sent (now blocked)" or just hidden? (Default: "would have sent (now blocked)" — strong demo moment)
6. Re-run `/plan-design-review` and `/plan-eng-review` on the expanded plan before resuming implementation? (Default: YES — prior reviews are now partially stale)

Plus 5 carryover decisions from the AI-calls subplan eng review:
- 1.1 — Add in-process mutex to `store.ts`? (Default: YES)
- 1.2 — Short-circuit memory extraction on dedup? (Default: YES)
- 1.4 — Add `dotenv/config` to Temporal worker? (Default: YES)
- 1.6 — Replace `runClaudeAgent` Agent SDK call with the new `checkDiscretion`? (Default: YES — DRY)
- 2.3 — Surface `rejectedInferences` as `TimelineEvent` of type `INFERENCE_REJECTED`? (Default: YES — demo moment)

## How to pick this up

1. Don't run anything yet. Read `specs/UNREASONABLE_CONTINUITY_SPEC.md` and `components/staff-dashboard.tsx` first.
2. Confirm with Jerry which of the 11 open decisions he's accepting (most likely all defaults).
3. Start with foundation work in order: AI client helper → 4 original seams → 2 new seams → bucket classifier. The Living Profile data model + seed events can run in parallel with someone else.
4. The Temporal email timer is the highest-value addition for the pitch — prioritize it once foundations land.
5. Don't trust the spec's §14 privacy language — use the reframed thesis above.
6. Hardcoded AI outputs in `lib/server/demo-engine.ts` are the deterministic fallback values — keep their shape exactly, just move into the new helper.

If anything in this brief contradicts what you see in the code, the code is older than the brief. Ask Jerry.
