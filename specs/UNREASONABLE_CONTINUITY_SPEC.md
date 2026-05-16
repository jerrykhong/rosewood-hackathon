# Rosewood Living Profile / Unreasonable Continuity Spec

Canonical hackathon implementation contract. This document supersedes older
"memory engine only" framing and incorporates the project handoff dated
2026-05-16.

## 1. Product Thesis

**Rosewood Living Profile** is a unified system for Hackathon Problem Statement
#3 with two output surfaces sharing one governed substrate:

1. **Memory Engine**: checkout starts a long-running Temporal-backed guest
   relationship workflow. It extracts memories from consent-filtered stay
   events, generates staff role cards, plays a staff voice brief, requires
   manager approval, then one-click dispatches.
2. **Recommendation Email**: 3-6 months after checkout, the same durable
   workflow can generate a personalized concierge-tone email recommending 1-2
   other Rosewood properties, a sample 3-5 day itinerary, and a soft offer.

The product claim is simple: **checkout starts a long-running guest relationship workflow, not the end of the stay.**

For luxury hospitality, the point is not to automate warmth or replace staff judgment. The point is to preserve guest context across time, properties, and teams so that human staff can act with more continuity, restraint, and confidence.

The shared substrate is the **Living Profile**: comprehensive behavioral and
operational telemetry from a guest stay, captured under explicit consent,
sensitivity-tagged at ingestion, filtered by AI and policy, and only surfaced
through staff approval.

The Rosewood brand anchor is relationship continuity: Rosewood describes hospitality as creating connections, nurturing deeply personal relationships, making guests feel they belong "for one day or a lifetime," celebrating culture and community, and creating connection between people and place. This product turns that philosophy into a durable operating system.

## 2. What Must Be Built

Build a working application with:

- Staff dashboard for relationship memory, opportunities, approvals, and voice briefs.
- Living Profile panel showing consented, sensitivity-tagged stay events and bucket assignment.
- No-retraining staff UI that turns AI output into familiar role-based hospitality action cards.
- Guest mobile preview for consented, guest-safe continuity moments.
- Temporal workflow for long-running guest relationships.
- Structured AI outputs for memory extraction, gesture proposals, privacy checks, staff brief scripts, attribute inference, and recommendation email composition.
- Deterministic 10-bucket classifier with top-2 bucket scores.
- Email preview tab for the future 3-6 month recommendation email.
- Discretion BLOCK demo button that attempts to use a sensitive datapoint and shows refusal.
- Playable staff audio brief as a required demo moment, using ElevenLabs when configured and fallback audio otherwise.
- One-click dispatch for approved staff actions, voice readiness, guest-safe preview, and memory feedback.
- Synthetic seeded data across multiple luxury guest archetypes.
- End-to-end judging path that can be run locally with one seeded demo.

## 3. Product Boundaries

### In Scope

- Post-stay relationship continuity.
- Comprehensive stay-event capture under explicit consent.
- Sensitivity tags at event level: `operational`, `personalized`, `sensitive`, `never_surface`.
- Cross-property memory reuse with explicit source provenance.
- Cross-property recommendation email, gated by consent and staff approval.
- Staff approval before any guest-facing outreach.
- Staff-triggered one-click dispatch after approval.
- Compounding memory from staff approvals, dispatch outcomes, and service feedback.
- Discretion Check before drafts can be approved.
- Critical service constraints as operational records, not casual preferences.
- Durable workflow state that survives process restarts.
- Demo fast-forward controls for judging.

### Out of Scope

- Surveillance positioning or unconsented behavioral capture.
- Scraping private social media, private messages, or private signals.
- Surfacing sensitive inferences such as relationship dynamics, political or sexual orientation, country-of-origin inference, or health beyond guest-stated operational needs.
- Auto-sending guest outreach without staff approval.
- Fully generalized CRM replacement.
- Real Rosewood production integration.
- Payment, booking engine, or PMS implementation beyond mocked booking signals.

### Current Default Decisions

These defaults are part of the hackathon spec unless Jerry overrides them:

- Sensitive-tagged events are visible to manager-role views only.
- Multi-email UX is a list with collapsed details.
- Consent-withdrawn email state is visible as `would have sent (now blocked)`.
- Add an in-process mutex to the JSON store.
- Short-circuit duplicate memory extraction.
- Add `dotenv/config` to the Temporal worker.
- Replace legacy Agent SDK discretion calls with the shared `checkDiscretion` seam.
- Surface `rejectedInferences` as timeline events of type `INFERENCE_REJECTED`.

## 3.1 PMS Contrast And Staff Adoption

Core demo line:

> OPERA handles the billing. The Rosewood Memory Engine handles the relationship.

The product is a staff-approved relationship memory layer on top of the PMS. It must not look or behave like a PMS clone. PMS concepts such as room numbers, folios, rates, deposits, inventory, settlement, and housekeeping are secondary or absent from the primary interface.

Staff adoption rule: AI-native must not mean staff retraining. The system translates AI reasoning into familiar hospitality work:

- prepare
- brief
- approve
- dispatch
- follow up

The primary staff surface is role cards, not raw AI output or chat. Each role card must be understandable in under three seconds:

- `Know`: essential relationship context.
- `Do`: immediate staff action.
- `Do Not`: privacy and phrasing boundaries.
- `Critical`: verified service constraints.
- `Source`: provenance in plain language.

Use progressive reveal for model reasoning, confidence, source detail, and privacy checks. Default staff views should be plain-language and operational.

## 4. Required Stack

- **Next.js App Router** for web app and route handlers.
- **TypeScript** across app, worker, tests, and schemas.
- **Tailwind CSS** for UI styling.
- **Local JSON store** for current hackathon persistence under `.data/unreasonable-continuity.json`.
- **Prisma schema** may exist for future migration, but real Prisma/SQLite migration is deferred unless explicitly implemented.
- **Temporal TypeScript SDK** for workflows and worker.
- **Docker Compose Temporal** for local Temporal server.
- **Anthropic Claude structured outputs** via `@anthropic-ai/sdk`.
- **ElevenLabs text-to-speech** when configured, with local playable fallback audio for staff briefs.

## 5. Runtime Entrypoints

The rebuilt repo must expose these commands:

```bash
npm run dev
npm run worker
npm run db:seed
docker compose up temporal
npm run test
npm run test:e2e
```

Expected behavior:

- `npm run dev` starts the Next.js app.
- `npm run worker` starts the Temporal TypeScript worker.
- `npm run db:seed` resets or seeds the local demo data.
- `docker compose up temporal` starts the local Temporal dependency.
- `npm run test` runs unit, API, and workflow tests.
- `npm run test:e2e` runs the Playwright judging path.

## 6. Routes

### `/`

Staff dashboard.

Required surfaces:

- Guest list and active relationship state.
- Selected guest profile.
- Living Profile panel with seeded event stream, six inferred attributes, bucket badge, and sensitivity legend.
- Timeline of stays, notes, memories, consent changes, opportunities, drafts, voice briefs, and approvals.
- Current workflow run state.
- Memory provenance panel.
- Discretion Check panel.
- Email Preview tab for the 3-6 month recommendation email.
- Secondary action to test a blocked discretion scenario.
- Draft approval controls.
- Voice brief playback.

### `/guest/:token`

Guest mobile preview.

Required surfaces:

- Mobile-first consented preview.
- Guest-safe continuity explanation.
- Approved outreach or in-stay moment preview.
- Consent controls or consent state display.
- No internal notes, boundary-risk labels, staff-only reasoning, or AI raw output.

### `/demo`

Storyboard/spec link and judge path.

Required surfaces:

- Link to this spec and any storyboard/runbook artifact that exists.
- Demo runbook.
- Seed/reset controls.
- Exact 3-minute judging sequence.

## 7. API Contract

All API routes return JSON. Mutating routes must record a `TimelineEvent`.

### `POST /api/demo/seed`

Seeds the full demo dataset.

Request:

```json
{
  "scenario": "default"
}
```

Response:

```json
{
  "ok": true,
  "guestIds": ["guest_jazz_design", "guest_family_loyalist"],
  "heroGuestId": "guest_jazz_design"
}
```

### `GET /api/demo/state`

Returns the current staff-dashboard state. The response must include an
`aiMode` flag so the UI can show live Claude vs deterministic fallback mode.

Response:

```json
{
  "ok": true,
  "heroGuestId": "guest_jazz_design",
  "aiMode": "live",
  "guests": []
}
```

### `POST /api/guests/:id/events/checkout`

Starts or signals `GuestRelationshipWorkflow` for a guest checkout.

Request:

```json
{
  "stayId": "stay_hk_2026_05",
  "checkedOutAt": "2026-05-15T15:00:00.000Z"
}
```

Response:

```json
{
  "ok": true,
  "workflowId": "guest-relationship-guest_jazz_design",
  "runId": "temporal-run-id",
  "status": "CHECKOUT_RECEIVED"
}
```

### `POST /api/guests/:id/workflow/advance-quiet-period`

Demo-only fast-forward control. This must be clearly labeled in the UI as a judging control, not a production product feature. It may unblock either the quiet-period opportunity path or the 3-6 month recommendation email timer.

Request:

```json
{
  "days": 45,
  "reason": "demo_fast_forward"
}
```

Response:

```json
{
  "ok": true,
  "status": "QUIET_PERIOD_ADVANCED"
}
```

### `POST /api/guests/:id/privacy/block-demo`

Demo-only action that deliberately attempts to use a sensitive datapoint, such
as late-night key-card activity, in guest-facing copy. It must return a
`BLOCK` discretion verdict and must not create approvable outreach.

Response:

```json
{
  "ok": true,
  "verdict": "BLOCK",
  "blockedInferences": ["late-night property movement cannot be surfaced"],
  "requiredStaffAction": "Do not use this source in guest-facing copy."
}
```

### `POST /api/opportunities/:id/draft`

Generates a staff-reviewable outreach draft.

Request:

```json
{
  "tone": "warm_concise",
  "channel": "email"
}
```

Response:

```json
{
  "ok": true,
  "draftId": "draft_darkside_scarfes_001",
  "approvalState": "NEEDS_REVIEW",
  "privacyState": "PASS_WITH_NOTES"
}
```

### `POST /api/guests/:id/recommendation-email`

Generates the future 3-6 month recommendation email preview from the Living
Profile substrate, the assigned bucket, and ranked Rosewood property matches.
This route may be called by a Temporal activity or by a demo control.

Request:

```json
{
  "trigger": "email_timer_fire"
}
```

Response:

```json
{
  "ok": true,
  "emailId": "email_guest_jazz_design_london_001",
  "approvalState": "NEEDS_REVIEW",
  "privacyState": "PASS_WITH_NOTES"
}
```

### `POST /api/drafts/:id/approve`

Approves a draft for guest-safe use. This does not auto-send unless a future integration explicitly adds that behavior.

Request:

```json
{
  "approvedBy": "staff_demo_manager",
  "approvalNote": "Appropriate, source is guest-shared and prior approved preference."
}
```

Response:

```json
{
  "ok": true,
  "approvalState": "APPROVED"
}
```

### `POST /api/drafts/:id/voice-brief`

Generates or retrieves a cached ElevenLabs staff audio brief.

Request:

```json
{
  "voice": "staff_brief_default",
  "regenerate": false
}
```

Response:

```json
{
  "ok": true,
  "voiceBriefId": "voicebrief_scarfes_001",
  "audioUrl": "/generated/voicebrief_scarfes_001.mp3",
  "cached": true
}
```

### `POST /api/drafts/:id/dispatch`

Runs one-click dispatch after manager approval.

Requirements:

- Draft must be `APPROVED`.
- Privacy state must not be `BLOCK` or `REQUIRES_REVIEW`.
- Staff actions, voice brief, guest mobile preview, dispatch events, and memory feedback are created together.
- External providers may be mocked, but internal dispatch state must be real.

Request:

```json
{
  "requestedBy": "staff_demo_manager"
}
```

Response:

```json
{
  "ok": true,
  "dispatchRunId": "dispatch_draft_darkside_scarfes_001_1",
  "status": "COMPLETE"
}
```

### `GET /api/dispatch-runs/:id`

Returns a dispatch run and routed actions.

Response:

```json
{
  "run": {
    "id": "dispatch_draft_darkside_scarfes_001_1",
    "status": "COMPLETE"
  },
  "actions": []
}
```

### `PATCH /api/guests/:id/consent`

Updates consent settings and signals the workflow.

Request:

```json
{
  "relationshipMemoryEnabled": true,
  "personalizedOutreachEnabled": false,
  "voiceBriefEnabled": true,
  "behavioralCapture": true,
  "crossPropertyMemory": true,
  "sensitiveSignals": false,
  "source": "guest_mobile_preview"
}
```

Response:

```json
{
  "ok": true,
  "consentSettingId": "consent_guest_jazz_design"
}
```

### `GET /api/guests/:id/timeline`

Returns the guest timeline for staff view.

Response:

```json
{
  "guestId": "guest_jazz_design",
  "events": [
    {
      "id": "event_001",
      "type": "CHECKOUT",
      "occurredAt": "2026-05-15T15:00:00.000Z",
      "summary": "Guest checked out from Rosewood Hong Kong."
    }
  ]
}
```

## 8. Data Model

Implement these concepts in the current persistence layer. Field names may evolve, but the concepts and relationships are required. The current hackathon implementation may store them in the local JSON store; Prisma remains a future migration target.

### `Guest`

- `id`
- `displayName`
- `segment`
- `homeMarket`
- `guestToken`
- `createdAt`
- `updatedAt`

### `Property`

- `id`
- `name`
- `city`
- `country`
- `brandNotes`
- `senseOfPlaceTags`

### `Stay`

- `id`
- `guestId`
- `propertyId`
- `arrivalDate`
- `departureDate`
- `purpose`
- `status`

### `StayNote`

Legacy sparse note model. It may remain for backwards compatibility and staff
conversation notes, but the Living Profile substrate is `StayEvent`.

- `id`
- `stayId`
- `sourceType`
- `authorRole`
- `body`
- `sensitivity`
- `createdAt`

Allowed `sourceType` values:

- `GUEST_SHARED`
- `STAFF_OBSERVED`
- `OPERATIONAL`
- `APPROVED_PREFERENCE`

### `StayEvent`

Primary Living Profile event model. Seed and runtime logic should prefer this
model over ad hoc note strings.

- `id`
- `guestId`
- `stayId`
- `domain`
- `sourceType`
- `sensitivityTag`
- `consentClass`
- `payload`
- `occurredAt`
- `retentionPolicy`
- `createdAt`

Allowed `domain` values:

- `PRE_ARRIVAL`
- `ARRIVAL`
- `IN_ROOM_SENSOR`
- `IN_ROOM_TOUCHPAD`
- `FOOD_AND_BEVERAGE`
- `SPA_WELLNESS`
- `CONCIERGE`
- `PROPERTY_MOVEMENT`
- `COMMUNICATIONS`
- `POST_STAY`
- `CROSS_PROPERTY`
- `NEVER_CAPTURED_OR_SURFACED`

Allowed `sensitivityTag` values:

- `operational`
- `personalized`
- `sensitive`
- `never_surface`

Allowed `consentClass` values:

- `required`
- `default_on`
- `opt_in`
- `opt_in_extra_gate`

Source domains include:

- Pre-arrival CRM/booking: booking channel, room tier, party composition, dietary notes, mobility needs, special occasion.
- Arrival: mode of arrival, luggage, welcome amenity, language.
- In-room sensors: thermostat, lighting, DND state, mini-bar consumption, music.
- In-room touchpad: screen visits, service requests, menu browsing, cart edits, help button presses.
- Food and beverage: venue visits, wine selections, dish modifications, plate clearance, allergen incidents.
- Spa and wellness: treatments, practitioner requested by name, lingering time, fitness attendance.
- Concierge: recommendations requested, accepted or declined, restaurants booked, tickets, personal shopping.
- Property movement: key-card swipes, late-night returns, gym/pool/lounge access. These are sensitive by default.
- Communications: calls, outbound requests, app/WhatsApp messages, email, staff-recorded conversation notes.
- Post-stay: items left behind, final bill, departure tips, NPS.
- Cross-property: loyalty across Rosewood, booking attempts elsewhere, travel-advisor correspondence, guest-shared social posts.
- Never captured or never surfaced: health beyond stated operational needs, relationship dynamics, political/sexual orientation, country-of-origin inference, and other protected or inappropriate inferences.

### `Memory`

- `id`
- `guestId`
- `sourceNoteId`
- `sourceEventId`
- `sourceType`
- `category`
- `summary`
- `confidence`
- `usefulnessScore`
- `sensitivity`
- `approvedForReuse`
- `createdAt`

### `ServiceConstraint`

- `id`
- `guestId`
- `constraintType`
- `label`
- `severity`
- `source`
- `staffVerified`

Critical exclusions such as onions, pickles, and tomatoes must be represented here, not as generic preferences.

### `ConsentSetting`

- `id`
- `guestId`
- `relationshipMemoryEnabled`
- `personalizedOutreachEnabled`
- `voiceBriefEnabled`
- `behavioralCapture`
- `crossPropertyMemory`
- `sensitiveSignals`
- `updatedBy`
- `updatedAt`

Consent semantics:

- `behavioralCapture`: opt-in for sensor, touchpad, movement, and similar behavioral data.
- `crossPropertyMemory`: opt-in for shared Rosewood CRM and property-to-property memory reuse.
- `sensitiveSignals`: extra gate for late-night patterns, property movement, and similar sensitive signals.

### `CulturalProgram`

- `id`
- `propertyId`
- `name`
- `programType`
- `description`
- `startsAt`
- `endsAt`
- `tags`

### `Opportunity`

- `id`
- `guestId`
- `propertyId`
- `programId`
- `triggerType`
- `status`
- `whyThisGuest`
- `whyNow`
- `memoryUsedId`
- `createdAt`

### `LivingProfile`

- `id`
- `guestId`
- `incomeTier`
- `lifeStage`
- `travelParty`
- `tripMotivation`
- `homeBase`
- `tripPace`
- `primaryBucket`
- `topBucketScores`
- `sourceEventIds`
- `createdAt`
- `updatedAt`

### `RecommendedProperty`

- `id`
- `guestId`
- `sourceStayId`
- `bucketId`
- `propertyId`
- `rank`
- `reason`
- `frequencySignal`
- `createdAt`

### `RecommendationEmail`

- `id`
- `guestId`
- `bucketId`
- `recommendedPropertyIds`
- `subject`
- `body`
- `itinerary`
- `approvalState`
- `privacyState`
- `consentState`
- `createdAt`
- `approvedAt`
- `approvedBy`

### `OutreachDraft`

- `id`
- `opportunityId`
- `channel`
- `subject`
- `body`
- `approvalState`
- `privacyState`
- `privacyNotes`
- `discretionRisk`
- `createdAt`
- `approvedAt`
- `approvedBy`

### `VoiceBrief`

- `id`
- `draftId`
- `script`
- `audioPath`
- `provider`
- `voiceId`
- `cached`
- `createdAt`

### `TimelineEvent`

- `id`
- `guestId`
- `type`
- `summary`
- `metadata`
- `occurredAt`

### `WorkflowRun`

- `id`
- `guestId`
- `workflowId`
- `runId`
- `status`
- `lastKnownStep`
- `startedAt`
- `updatedAt`

### `RoleCard`

- `id`
- `draftId`
- `role`
- `know`
- `do`
- `doNot`
- `critical`
- `source`

Roles:

- `Concierge`
- `Host`
- `Chef/F&B`
- `Front Desk`
- `Manager`

### `DispatchRun`

- `id`
- `draftId`
- `requestedBy`
- `status`
- `startedAt`
- `completedAt`

Dispatch states:

- `PLANNED`
- `READY`
- `DISPATCHING`
- `PARTIAL`
- `COMPLETE`
- `FAILED`
- `BLOCKED_BY_PRIVACY`

### `DispatchAction`

- `id`
- `dispatchRunId`
- `target`
- `channel`
- `summary`
- `status`
- `payload`

### `MemoryFeedbackSignal`

- `id`
- `guestId`
- `dispatchRunId`
- `signalType`
- `summary`
- `source`
- `createdAt`

### Retention Policy

Each `StayEvent` must carry or resolve to a retention policy:

- `required`: retain while needed for booking, safety, billing, or operational recordkeeping.
- `default_on`: retain for the demo relationship window unless the guest disables relationship memory.
- `opt_in`: retain only while the relevant consent flag remains enabled.
- `opt_in_extra_gate`: retain only for manager-visible filtering and never surface directly in guest-facing copy.
- `never_surface`: may be logged only as a blocked/rejected inference category, not as reusable personalization material.

## 9. Seed Data

Seed exactly eight synthetic guest profiles. The hero is one example, not the whole product.

Every seeded guest must include the six segmentation attributes and top-2 bucket
scores. Elena Marquez, the jazz/design hero guest, maps to **B10 Next-Gen
Inheritor**.

### 1. Jazz/Design Hero Guest

Guest archetype:

- International design collector.
- Stayed at Rosewood Hong Kong.
- Emotional connection to DarkSide: live jazz, rare spirits, vintage cigars, intimate design, Kowloon atmosphere.
- Later signal: London visit overlaps with a Scarfes Bar cultural/music moment.
- Cross-property opportunity: staff-approved note that Scarfes may suit the guest because of the guest's prior guest-shared love of live jazz and atmospheric hotel bars.

Important:

- Do not imply private behavior.
- Do not say "we saw you" or "we tracked you."
- Use provenance: guest-shared comment and staff-observed service note from the stay.
- Seed 15-20 `StayEvent` records across at least five domains.
- Include accepted events, filtered sensitive events, and at least four rejected inferences.
- Hero source arc: Rosewood Hong Kong stay, DarkSide affinity, later London/Scarfes signal.

### 2. Family Celebration Loyalist

- Multi-generational family traveler.
- Birthday or anniversary stay.
- Values connecting rooms, quiet breakfast timing, and child-friendly pacing.
- Opportunity: future celebration planning note or private dining suggestion.

### 3. Founder/Business Recovery Traveler

- Founder arrives exhausted after a board meeting.
- Values frictionless check-in, quiet room, early coffee, and privacy.
- Opportunity: next-stay recovery routine prepared without over-personalizing stress.

### 4. Culinary Collector

- Travels for restaurant and market experiences.
- Shares interest in regional producers and chef counters.
- Opportunity: property culinary program invitation with clear consent.

### 5. Wellness Retreat Traveler

- Values sleep, spa rhythm, hydration, and calm transitions.
- Has operational constraints around late arrivals.
- Opportunity: pre-arrival wellness itinerary and room setup.

### 6. Art/Architecture Patron

- Values architecture tours, private gallery access, and local craft.
- Opportunity: cultural program that fits property Sense of Place.

### 7. Assistant-Managed UHNW Traveler

- Communications flow through an assistant.
- Requires strict staff approval and assistant-channel preference.
- Opportunity: staff brief and itinerary prep only, not direct guest outreach unless consented.

### 8. Competitive Luxury Convert

- Prior history with Aman, Four Seasons, Mandarin Oriental, or Peninsula-style competitors.
- Values recognition and consistency.
- Opportunity: demonstrate continuity without naming competitors in guest-facing copy.

### 10-Bucket Segmentation

The segmentation input has six attributes:

- `income_tier`: `high` ($200-500k household income) or `ultra` ($500k+).
- `life_stage`: `young_professional`, `established`, or `elder_affluent`.
- `travel_party`: `solo`, `couple`, `family`, or `group`.
- `trip_motivation`: `relaxation_wellness`, `culture_exploration`, `status_scene`, or `adventure_nature`.
- `home_base`: `major_metro`, `secondary_city`, or `international_nonwestern`.
- `trip_pace`: `slow_immersive` or `fast_curated`.

Classifier rules:

- Bucket assignment is deterministic and should be roughly 50 lines, not an AI seam.
- `income_tier` and `travel_party` are hard filters.
- `trip_motivation` is the primary differentiator.
- `life_stage`, `home_base`, and `trip_pace` are tiebreakers.
- Store the top-2 bucket scores.
- Each bucket maps to 3-4 top Rosewood properties.
- After assigning the bucket, rank properties by repeat-guest frequency for that bucket, filter out the property the guest just stayed at, and choose the top 1-2 for the recommendation email.

Required bucket ids:

- `B01` Young Power Couple
- `B02` Wellness Pilgrim
- `B03` Family Legacy Traveler
- `B04` Founder Recovery Traveler
- `B05` Culinary Collector
- `B06` Art/Architecture Patron
- `B07` Assistant-Managed UHNW Traveler
- `B08` Competitive Luxury Convert
- `B09` Elder Affluent Ritualist
- `B10` Next-Gen Inheritor

## 10. Workflow Contract

### Parent Workflow

`GuestRelationshipWorkflow`

Requirements:

- One workflow per guest.
- Workflow ID format: `guest-relationship-${guestId}`.
- Handles checkout events, quiet periods, consent changes, program triggers, booking signals, draft approvals, recommendation-email timers, and next-stay prep.
- Persists progress in Temporal and mirrors user-visible state to `WorkflowRun`.
- Never performs irreversible guest-facing outreach directly.

Temporal is required because the core product is a long-running durable process. A checkout-triggered relationship may wait days, months, or years before the next relevant signal, and it must resume after crashes, network failures, or infrastructure outages.

The 3-6 month recommendation email timer is the canonical durable workflow
moment. The workflow should sleep for the real recommendation window in
production and accept a demo signal that fires the same path immediately.

### Signals

- `checkout(stayId, checkedOutAt)`
- `advanceQuietPeriod(days, reason)` demo-only
- `consentChanged(consentSettingId)`
- `programAvailable(programId)`
- `bookingSignal(stayId)`
- `draftApproved(draftId)`
- `emailTimerFire(reason)` demo/test signal for the 3-6 month email path

### Queries

- `relationshipState()`
- `currentStep()`
- `pendingApprovals()`

### Child Workflows

#### `MemoryExtractionWorkflow`

- Reads eligible `StayEvent` records.
- Applies consent, source, retention, and sensitivity filtering.
- Calls Claude structured output for memory extraction.
- Writes `Memory`, `ServiceConstraint`, rejected-inference `TimelineEvent`, and profile records.

#### `LivingProfileWorkflow`

- Infers the six segmentation attributes from consent-filtered stay events and booking data.
- Runs the deterministic bucket classifier.
- Stores top-2 bucket scores.
- Ranks 1-2 Rosewood properties for future recommendation.

#### `OutreachOpportunityWorkflow`

- Waits through quiet period.
- Matches guest memories to cultural programs or booking signals.
- Produces `Opportunity` with why-this-guest, why-now, memory-used provenance.

#### `StaffBriefWorkflow`

- Builds staff-ready briefing material.
- Calls Claude structured output for brief script.
- Calls ElevenLabs or cached fallback for playable audio.
- Writes `VoiceBrief`.

#### `RecommendationEmailWorkflow`

- Waits for the 3-6 month email timer or a demo `emailTimerFire` signal.
- Checks current consent before composing.
- Calls Claude structured output for the concierge-tone recommendation email.
- Includes 1-2 recommended properties and a 3-5 day sample itinerary.
- Writes `RecommendationEmail` in `NEEDS_REVIEW` state.
- If consent was withdrawn, stores visible state as `would have sent (now blocked)` for the demo and does not create sendable outreach.

#### `NextStayPrepWorkflow`

- Runs after booking signal.
- Converts approved memories and service constraints into operational prep tasks.
- Separates guest-safe welcome moments from staff-only constraints.

#### `DispatchOrchestrationWorkflow`

- Runs only after staff approval.
- Routes role cards to staff surfaces.
- Makes voice brief available to staff.
- Publishes approved guest-safe mobile preview.
- Records dispatch outcomes and memory feedback signals.
- Blocks dispatch when privacy or approval requirements are not satisfied.

## 11. Demo Fast-Forward Rule

`advanceQuietPeriod` is a demo control only.

UI copy must say:

> Demo control: fast-forwards the durable quiet period or recommendation timer for judging. Production waits on real time or real booking/program signals.

The production workflow should use Temporal timers and signals. The demo can use a signal to unblock the timer path.

## 12. AI Contract

Claude structured outputs must be used for schema-valid JSON. The application must validate responses before writing records.

### Model Defaults

All Anthropic calls use one shared helper:

`lib/server/ai/client.ts`

Required behavior:

- Model: `claude-opus-4-7` exactly.
- Thinking: `thinking: { "type": "adaptive" }` only.
- Do not send `budget_tokens`, `temperature`, `top_p`, or `top_k`; Opus 4.7 rejects these in this project configuration.
- Use `client.messages.parse()` with Zod schemas via `zodOutputFormat` from `@anthropic-ai/sdk/helpers/zod`.
- Use streaming for `max_tokens` above roughly 16000.
- Skip prompt caching because project prompts are below the 4096-token minimum cacheable prefix.
- On missing `ANTHROPIC_API_KEY` or any AI error, return deterministic seed fallback values and `console.warn` the fallback.

The helper API should be equivalent to:

```ts
callStructured(schema, prompt, fallback)
```

### Required Seams

All seams must use `client.messages.parse()` through the shared helper.

| # | Seam | Input | Output |
|---|---|---|---|
| 1 | `extractMemoryAndConstraints` | Consent-filtered `StayEvent[]` | `{ memories, serviceConstraints, rejectedInferences }` |
| 2 | `proposeGesture` | Memory + program + guest bucket | `{ whyThisGuest, whyNow, memoryUsed, suggestedGesture, guestFacingCopy, staffOnlyNotes, riskFlags }` |
| 3 | `checkDiscretion` | Draft + sensitivity tags of memories | `{ verdict, whatMayFeelTooFamiliar, allowedSourcesUsed, blockedInferences, requiredStaffAction }` |
| 4 | `generateStaffBriefScript` | Draft + memories + constraints | `{ spokenScript, keyMemory, serviceConstraints, doNotSay, staffAction }` |
| 5 | `inferAttributes` | `StayEvent[]` + booking | Six-attribute Living Profile object |
| 6 | `composeRecommendationEmail` | Guest + bucket + recommended properties + itinerary template | Email subject and body |
| 7 | Bucket classification | Six attributes | Top-2 bucket scores; deterministic, not AI |

Output constraints:

- `memory.summary` maximum 140 characters.
- `draft.body` maximum 240 characters.
- `voiceBrief.script` maximum 320 characters.
- Guest-facing copy must not include "we saw", "we noticed", "we tracked", competitor names, or behavioral inference language.
- Few-shot current hardcoded demo values as tone exemplars.

### `ImplicitProfileExtraction`

```json
{
  "type": "object",
  "required": ["memories", "serviceConstraints", "rejectedInferences"],
  "additionalProperties": false,
  "properties": {
    "memories": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["category", "summary", "sourceType", "confidence", "sensitivity"],
        "additionalProperties": false,
        "properties": {
          "category": { "type": "string" },
          "summary": { "type": "string" },
          "sourceType": { "type": "string" },
          "confidence": { "type": "number" },
          "sensitivity": { "type": "string" }
        }
      }
    },
    "serviceConstraints": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["label", "severity", "source"],
        "additionalProperties": false,
        "properties": {
          "label": { "type": "string" },
          "severity": { "type": "string" },
          "source": { "type": "string" }
        }
      }
    },
    "rejectedInferences": {
      "type": "array",
      "items": { "type": "string" }
    }
  }
}
```

### `HospitalityGestureProposal`

Required fields:

- `whyThisGuest`
- `whyNow`
- `memoryUsed`
- `suggestedGesture`
- `guestFacingCopy`
- `staffOnlyNotes`
- `riskFlags`

### `DiscretionCheck`

Required fields:

- `verdict`: `PASS`, `PASS_WITH_NOTES`, `REQUIRES_REVIEW`, or `BLOCK`
- `whatMayFeelTooFamiliar`
- `allowedSourcesUsed`
- `blockedInferences`
- `requiredStaffAction`

### `StaffBriefScript`

Required fields:

- `spokenScript`
- `keyMemory`
- `serviceConstraints`
- `doNotSay`
- `staffAction`

### `LivingProfileAttributeInference`

Required fields:

- `incomeTier`
- `lifeStage`
- `travelParty`
- `tripMotivation`
- `homeBase`
- `tripPace`
- `sourceEventIds`
- `rejectedInferences`

Allowed values are the six-attribute segmentation values in section 9.

### `RecommendationEmailComposition`

Required fields:

- `subject`
- `body`
- `recommendedProperties`
- `itinerary`
- `memoryUsed`
- `privacyNotes`
- `riskFlags`

Rules:

- Recommend 1-2 Rosewood properties.
- Include a sample 3-5 day itinerary.
- Tone is concierge-like, restrained, and guest-safe.
- Do not reveal internal bucket ids, staff notes, sensitive events, or behavioral tracking.
- If consent has been withdrawn, generate only an internal preview state marked blocked; do not create sendable copy.

## 13. Voice Contract

Playable staff audio is a required demo step. Use ElevenLabs text-to-speech
when configured; a deterministic cached file or generated sine-wave fallback is
acceptable when `ELEVENLABS_API_KEY` is missing.

Implementation rules:

- Generate a playable staff auto-brief audio file.
- Cache generated audio locally under a deterministic path such as `public/generated/voice-briefs/{draftId}.mp3`.
- Regenerate live when `ELEVENLABS_API_KEY` is present and `regenerate` is true.
- Use cached demo audio or sine-wave fallback when the key is missing.
- Never use voice for unsolicited guest contact in the demo.
- Voice is for staff readiness.

Demo brief example:

> Brief for Scarfes Bar host team. This guest previously shared that DarkSide felt memorable because of the live jazz, low-lit room, and rare spirits program. Mention Scarfes naturally as a good fit if the guest asks for an evening recommendation. Do not imply tracking. Do not mention internal scoring.

## 14. Privacy Rules

Never frame the product as surveillance.

The privacy thesis is not "collect almost nothing." The thesis is Apple-style
privacy for hospitality: collect what a luxury hotel already sees, only under
clear consent, tag it strictly, filter it before use, and require a human staff
gate before guest-facing action.

Allowed inputs, subject to consent:

- Guest-shared preferences and requests.
- Staff-observed service notes.
- Operational constraints.
- Prior approved preferences.
- Touchpad, sensor, movement, F&B, spa, concierge, communications, post-stay, and cross-property events when covered by the relevant consent class.

Consent gates:

- `relationshipMemoryEnabled` gates durable relationship memory.
- `personalizedOutreachEnabled` gates outreach and recommendation email creation.
- `voiceBriefEnabled` gates staff audio generation.
- `behavioralCapture` gates sensor, touchpad, movement, and similar event capture.
- `crossPropertyMemory` gates cross-property CRM and recommendation reuse.
- `sensitiveSignals` gates late-night, movement, and other extra-sensitive signals.

Sensitivity handling:

- `operational` may be used for service delivery and critical constraints.
- `personalized` may be used for staff-approved personalization.
- `sensitive` may be manager-visible only by default and must not appear directly in guest-facing copy.
- `never_surface` may be used only to document rejection, blocking, or policy filtering.

Blocked or review-required:

- Inferred private behavior.
- Health, financial, relationship, political, sexual-orientation, country-of-origin, or identity assumptions unless explicitly guest-shared and operationally necessary.
- Sensitive emotional states unless reframed as a guest-stated operational preference.
- Competitive-history references in guest-facing copy.
- Late-night movement, key-card, or sensor-derived behavioral language in guest-facing copy.
- Any outreach that reveals internal scoring, staff notes, model reasoning, or the existence of surveillance-like source data.

Every generated outreach or email preview must show staff:

- Why this guest.
- Why now.
- Which memory or event category was used.
- What may feel too familiar.
- Which sources were allowed.
- Which inferences were blocked.
- Staff approval state.

## 15. Staff Dashboard Requirements

The dashboard should make the system inspectable.

Required panels:

- Guest roster.
- Relationship workflow state.
- Living Profile panel with 15-20 seeded events for the hero guest across at least five domains.
- Bucket badge, six attributes, and top-2 bucket scores.
- Sensitivity legend using operational/personalized/sensitive visual dots.
- Timeline.
- Memory card.
- Source provenance.
- Service constraints.
- Opportunity.
- Draft.
- Email Preview tab with future recommendation email and consent-withdrawn blocked state.
- Discretion Check.
- Discretion BLOCK demo action.
- Staff approval.
- Voice brief.
- One-click dispatch.
- Memory feedback signals.

Primary staff UI:

- Role cards for `Concierge`, `Host`, `Chef/F&B`, `Front Desk`, and `Manager`.
- Default copy uses hospitality language, not model jargon.
- AI reasoning, source details, and privacy checks are one click deeper.
- Staff can understand the recommended action in under three seconds.

Approval states:

- `NEEDS_REVIEW`
- `APPROVED`
- `REJECTED`
- `BLOCKED_BY_PRIVACY`

Opportunity states:

- `PENDING_SIGNAL`
- `READY_FOR_DRAFT`
- `DRAFT_CREATED`
- `APPROVED`
- `CLOSED`

Visual and interaction requirements:

- Discretion colors: `PASS` moss, `PASS_WITH_NOTES` brass, `REQUIRES_REVIEW` wine/40, `BLOCK` wine/70.
- Use state icons such as shield check, info, alert triangle, and lock/keyhole where the icon library supports them.
- Use per-panel skeleton states during AI latency.
- Loading copy examples: "Extracting relationship memory...", "Composing source-grounded outreach...", "Running discretion check...", "Drafting staff brief script...".
- Busy regions must use `aria-live="polite"`.
- Header badge must show `Claude live` when `aiMode` is live and `Demo mode` when deterministic fallback is active.

## 16. Guest Mobile Preview Requirements

The guest preview must feel calm, transparent, and consent-first.

It may show:

- Approved guest-facing copy.
- Guest-safe explanation of personalization.
- Consent status.
- Simple preference controls.

It must not show:

- Staff notes.
- AI JSON.
- Boundary note.
- Internal memory score.
- Workflow internals.
- Competitive history.

## 17. Exact 3-Minute Demo Path

1. 0:00-0:10 Open `/`. Living Profile panel is visible with about 15 events, sensitivity legend, and bucket badge `B10 Next-Gen Inheritor`.
2. 0:10-0:25 Trigger checkout. Temporal starts or signals `GuestRelationshipWorkflow`. Claude extracts memory and constraints from consent-filtered events and records rejected inferences.
3. 0:25-0:40 Use demo fast-forward. The durable quiet-period path unblocks and creates the Scarfes opportunity.
4. 0:40-1:00 Generate draft. Claude proposes the gesture and runs discretion. Result should be `PASS_WITH_NOTES` for the normal path.
5. 1:00-1:20 Generate and play the staff voice brief. ElevenLabs is used when configured; cached or sine-wave fallback is acceptable for local demo.
6. 1:20-1:40 Approve and dispatch. Role cards route to staff surfaces and the guest-safe preview becomes available.
7. 1:40-2:00 Switch to Email Preview. Show the future 3-6 month recommendation email with Scarfes/London-style itinerary and soft offer, generated from the same Living Profile substrate.
8. 2:00-2:30 Run the privacy demo. Click the BLOCK demo action that tries to surface late-night key-card data. Discretion returns `BLOCK` and visibly refuses.
9. 2:30-3:00 End on the thesis: comprehensive capture, consented, filtered, staff-approved. Two output surfaces, one substrate.

## 18. Judge Walkthrough Points

1. Directly solves post-stay relationship continuity.
2. Checkout starts a durable workflow.
3. Not a chatbot or generic RAG wrapper.
4. Uses multiple realistic luxury guest profiles.
5. Shows a fully sensed, consented, sensitivity-tagged Living Profile.
6. Turns emotional memory into practical staff action.
7. Preserves human staff approval.
8. Has a visible Discretion Check, including a BLOCK refusal.
9. Shows cross-property continuity through DarkSide and Scarfes.
10. Uses voice for staff readiness, not unsolicited guest contact.
11. Shows the 3-6 month recommendation email as the second output surface.
12. Owns every layer after the PMS: memory, reasoning, approval, dispatch, email preview, and feedback.

## 19. Test Plan

### Unit Tests

- Consent filtering.
- Sensitivity filtering for `operational`, `personalized`, `sensitive`, and `never_surface`.
- `StayEvent` retention policy mapping.
- Critical service constraints.
- Memory scoring.
- Structured-output validation.
- AI fallback values validate against Zod schemas.
- Six-attribute inference schema.
- Deterministic bucket classifier and top-2 scores.
- Recommendation property ranking excludes the just-stayed property.
- Recommendation email redaction and consent-blocked state.
- Privacy verdict mapping.
- Guest-safe copy redaction.
- In-process store mutex protects concurrent JSON writes.
- Guest tokens are random hex, not predictable strings.

### Workflow Tests

Required path:

`checkout -> memory extraction -> living profile -> quiet period -> opportunity -> draft -> voice brief -> approval -> recommendation email timer`

Assertions:

- Workflow state resumes after worker restart.
- Demo fast-forward unblocks only demo timer path.
- Consent changes block new outreach when disabled.
- Consent withdrawal produces "would have sent (now blocked)" recommendation email state.
- Service constraints survive memory filtering.
- Draft approval requires privacy pass or staff override where allowed.
- `emailTimerFire` signal exercises the same path as the 3-6 month timer.

### API Tests

- `POST /api/demo/seed`
- `GET /api/demo/state`
- `POST /api/guests/:id/events/checkout`
- `POST /api/guests/:id/workflow/advance-quiet-period`
- `POST /api/guests/:id/privacy/block-demo`
- `POST /api/opportunities/:id/draft`
- `POST /api/guests/:id/recommendation-email`
- `POST /api/drafts/:id/approve`
- `POST /api/drafts/:id/voice-brief`
- `POST /api/drafts/:id/dispatch`
- `GET /api/dispatch-runs/:id`
- `PATCH /api/guests/:id/consent`
- `GET /api/guests/:id/timeline`

Mock Anthropic and ElevenLabs responses. Validate that mock outputs still pass local JSON schema validation.

### Playwright E2E

Cover the exact 3-minute judging path:

- Desktop staff dashboard.
- Living Profile panel and bucket badge.
- Draft generation.
- Privacy gate.
- BLOCK demo refusal.
- Voice brief playback control appears.
- One-click dispatch completes.
- Email Preview tab shows the recommendation email.
- Feedback signal appears after dispatch.
- Mobile guest preview.

### Manual QA

- Desktop dashboard at common laptop widths.
- Mobile guest preview at iPhone-sized viewport.
- Audio playback fallback without `ELEVENLABS_API_KEY`.
- Empty state after seed reset.
- Consent disabled state.
- Claude-live vs demo-mode badge.

## 20. Implementation Notes

Recommended source layout:

```text
app/
  page.tsx
  demo/page.tsx
  guest/[token]/page.tsx
  api/
components/
lib/
  server/
    ai/
      client.ts
      extract-memory.ts
      propose-gesture.ts
      check-discretion.ts
      staff-brief.ts
      infer-attributes.ts
      compose-recommendation-email.ts
    demo-engine.ts
    seed-data.ts
    store.ts
    buckets.ts
  privacy/
  voice/
prisma/
  schema.prisma
  seed.ts
temporal/
  workflows.ts
  activities.ts
  worker.ts
tests/
  unit/
  api/
  workflow/
e2e/
  judging-path.spec.ts
public/
  generated/
```

Recommended environment variables:

```bash
DATABASE_URL="file:./dev.db" # optional unless Prisma migration is enabled
TEMPORAL_ADDRESS="localhost:7233"
ANTHROPIC_API_KEY=""
ELEVENLABS_API_KEY=""
ELEVENLABS_VOICE_ID=""
```

Current implementation notes:

- The current hackathon store is `.data/unreasonable-continuity.json`; Prisma migration is deferred.
- `temporal/worker.ts` must import `dotenv/config` so worker processes see API keys and Temporal settings.
- Temporal UI should be exposed at port `8233` in `docker-compose`.
- Existing deterministic outputs in `lib/server/demo-engine.ts` are the fallback values for AI seams; preserve shape while moving calls behind the shared helper.
- Replace any legacy `runClaudeAgent` discretion call with the new `checkDiscretion` seam.
- Surface `rejectedInferences` as timeline events of type `INFERENCE_REJECTED`.

## 21. Production Hardening Roadmap

After the hackathon build:

- Replace local JSON/SQLite persistence with Postgres.
- Add authentication and role-based access.
- Integrate PMS/CRM/booking sources with explicit consent mapping.
- Add audit log immutability.
- Add configurable retention policies.
- Add regional privacy controls.
- Add production Temporal namespace and observability.
- Add outbound communication provider only after approval workflow is hardened.
- Add guest-controlled Living Profile editor.
- Add real-time event stream animation.
- Add production evals for AI seams.
- Add staff training copy and policy review.

## 22. Official Source Notes

- Rosewood "Our Story": relationship, belonging, culture, connection, and Sense of Place language. https://www.rosewoodhotels.com/en/about/our-story
- Rosewood Hong Kong DarkSide: rare spirits, vintage cigars, classic cocktails, and live jazz. https://www.rosewoodhotels.com/en/hong-kong/dining/darkside
- Rosewood London Scarfes Bar: cocktails, live jazz, and memorable bar experience positioning. https://www.rosewoodhotels.com/en/london/dining/scarfes-bar
- Temporal docs: durable, crash-proof execution that resumes after crashes, outages, and long waits. https://docs.temporal.io/
- Anthropic structured outputs docs: schema-constrained, parseable JSON outputs. https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- ElevenLabs text-to-speech docs: generated spoken audio, emotional context from text, and voice settings. https://elevenlabs.io/docs/capabilities/text-to-speech
