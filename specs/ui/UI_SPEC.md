# Rosewood Living Profile — UI/UX Specification

Companion to `specs/UNREASONABLE_CONTINUITY_SPEC.md`. Where the main spec drifts from this file, this file wins on UI matters.

Mockups live in `specs/ui/mockups/`. Each `.html` file is standalone — open in any browser, no build step.

## Design Tokens

Palette (from `tailwind.config.ts`):

| Token | Hex | Role |
|---|---|---|
| `obsidian` | `#121111` | Page background |
| `charcoal` | `#201f1d` | Panel background (with 0.74 alpha) |
| `graphite` | `#2b2926` | Inner surface |
| `ivory` | `#f4efe5` | Primary text |
| `linen` | `#d8cbb8` | Secondary text (use at 70-85% alpha for tertiary) |
| `brass` | `#b08a3e` | Accent — selected state, action highlights, PASS_WITH_NOTES |
| `moss` | `#5d725f` | Positive — PASS verdict, dispatch success |
| `wine` | `#7e3f4a` | Negative — BLOCK verdict, blocked state |
| `rosewood` | `#8b4c52` | Brand atmosphere (used in page-bg radial gradient) |

Background: radial gradient from top-left wine → transparent over a linear charcoal→obsidian gradient (see `app/globals.css`).

Typography: Inter, weights 400/600/700. Section titles `text-xs uppercase tracking-[0.18em]`. Headings `text-3xl font-semibold` (page), `text-lg font-semibold` (panel), `text-sm font-semibold` (rows).

Container: `console-panel` class — `rgba(32, 31, 29, 0.74)` background, `1px solid rgba(216, 203, 184, 0.18)` border, 24px-80px-rgba(0,0,0,0.22) shadow, `backdrop-filter: blur(18px)`.

## Component Vocabulary

Existing primitives in `components/staff-dashboard.tsx` (reuse, don't rebuild):

| Component | Purpose | Example |
|---|---|---|
| `console-panel` | Section container | every sidebar block |
| `SectionTitle` | Icon + uppercase title row | "Discretion Check" |
| `StatusPill` | Pill-shaped status with brass border | "MEMORY_EXTRACTED" |
| `Metric` | Big-number + label card | "Memories: 2" |
| `BriefRow` | Label/value two-col row | role cards (Know / Do / etc.) |
| `StatusLine` | Stacked label + value | sidebar status indicators |
| `Empty` | Dashed-border placeholder | "no events yet" |
| `ActionButton` | Primary/secondary button | "Trigger Checkout" |

New primitives this spec adds:

| Component | Purpose | Notes |
|---|---|---|
| `BucketBadge` | Pill showing bucket code + name | `B10 · Next-Gen Inheritor` |
| `SensitivityDot` | Color-coded dot for event sensitivity | operational/personalized/sensitive |
| `AttributeChip` | Soft pill for one of the 6 attributes | `income · ultra` |
| `EventRow` | Domain icon + summary + timestamp + sensitivity dot | per StayEvent |
| `EmailModal` | Full-screen overlay styled as a real email | Email Preview |
| `DiscretionTone` | StatusLine variant with tone prop | PASS / PASS_WITH_NOTES / REQUIRES_REVIEW / BLOCK |

## State Coverage Matrix

For every new feature, specify all 5 states. Empty states are features — give them warmth and a primary action.

| Feature | Loading | Empty | Error | Success | Fallback (no API key) |
|---|---|---|---|---|---|
| Living Profile panel | Shimmer rows (5 placeholder events) | "Events appear as the guest interacts with the property." | Inherit top error banner | Populated stream + bucket + attributes | Same as success + "Demo mode" badge in header |
| Discretion Check | "Reviewing for discretion..." | "Shown after draft generation." | Inherit error | Color-coded by verdict | Same + demo badge |
| Email Preview modal | "Composing recommendation..." | (modal not opened) | Inherit error | Styled email content | Same + demo badge |
| Role cards | 5-card skeleton with `animate-pulse` | Fallback cards (existing) | Stay on fallback + log | Real cards | Same |
| Voice brief | "Drafting brief script..." | "Generate the staff voice brief after the draft." | Inherit error | Audio + script text | Same + sine-wave audio |

## Loading Copy

Use domain language, not "Loading...":

| Action | Copy |
|---|---|
| Checkout | "Extracting relationship memory..." |
| Draft generation | "Composing source-grounded outreach..." |
| Discretion sub-call | "Running discretion check..." |
| Voice brief | "Drafting staff brief script..." |
| Email recommendation | "Composing recommendation..." |
| Attribute inference | "Synthesizing living profile..." |

Each takes 1.5-3 seconds. The copy IS the demo narration.

## Discretion State Tone Map

| Verdict | Background tint | Icon | Subtext |
|---|---|---|---|
| `PASS` | `bg-moss/15 border-moss/40` | `ShieldCheck` | — |
| `PASS_WITH_NOTES` | `bg-brass/15 border-brass/40` | `Info` | Discretion notes inline |
| `REQUIRES_REVIEW` | `bg-wine/15 border-wine/40` | `AlertTriangle` | "Manager override required" |
| `BLOCK` | `bg-wine/30 border-wine/60` | `LockKeyhole` | "Cannot dispatch" (bold) |

## Sensitivity Tag Legend

Each StayEvent has a sensitivity tag. Visible legend on first dashboard render:

| Tag | Dot color | Visible to | Used in AI input |
|---|---|---|---|
| `operational` | moss | All staff roles | Always (service-essential) |
| `personalized` | brass | All staff roles (with consent) | If consent.behavioralCapture |
| `sensitive` | wine | Manager role only | Only if consent.sensitiveSignals; never surfaces in guest-visible copy |
| `never_surface` | linen/40 (hollow) | Internal audit only | Never — present in raw capture for audit, blocked from AI seams |

## Demo-Mode Badge

Header indicator drawn from `/api/demo/state.aiMode`:

- `● Claude live` (brass dot + brass text) — `ANTHROPIC_API_KEY` set
- `○ Demo mode` (linen/55 hollow + linen/55 text) — fallback mode

Always visible. Honesty > polish.

## Motion

| Trigger | Animation | Duration |
|---|---|---|
| Panel populates after AI call | Fade-in from opacity-0 + translate-y-1 | 150ms ease-out |
| New event appears in Living Profile stream | Slide-in from above, height auto-expand | 200ms ease-out |
| Discretion state changes | Color tween | 250ms ease-in-out |
| Loading skeleton | Tailwind `animate-pulse` | infinite |
| Modal open/close | Backdrop fade + content scale 95→100 | 200ms |
| Voice brief playing | Bar amplitude pulse over audio element | sync with playback |

## Accessibility

- `aria-live="polite"` on the busy region (top of judging-flow panel)
- Every color-coded state pairs color with an icon — no color-only signal
- Keyboard navigation: tab order matches reading order; Esc closes modals
- Touch targets minimum 44px (existing `ActionButton` is 40px — bump to 44 in CSS)
- Color contrast: ivory on charcoal is 12.5:1 (AAA); linen at 70% on charcoal is 7.2:1 (AAA)

## Mockup Index

| File | What it shows | Decision it informs |
|---|---|---|
| `mockups/living-profile.html` | Three visualization options (A event log / B sectioned cards / C portrait) side-by-side using Elena Marquez's data | Living Profile visual direction |
| `mockups/dashboard.html` | Full updated dashboard with all new state polish | Holistic density check |
| `mockups/email-preview.html` | Email Preview as a styled real-email modal | Modal-vs-tab + email visual treatment |
| `mockups/discretion-states.html` | All 4 discretion states rendered side-by-side | State coverage validation |
| `mockups/loading-states.html` | Skeleton states for each panel | Loading-experience timing |
| `mockups/block-demo.html` | BLOCK demo button + post-click refusal state | Demo moment design |
| `mockups/guest-mobile-preview.html` | Mobile preview, current + new Living Profile fields | Guest-facing privacy controls |

## Open Decisions

| # | Decision | Default | Mockup |
|---|---|---|---|
| 1 | Living Profile visualization: A, B, or C? | C (portrait) | `living-profile.html` |
| 2 | Email Preview: modal/overlay vs in-dashboard tab? | Modal styled as real email | `email-preview.html` |
| 3 | Sensitivity-reveal policy: manager only or all dashboard viewers? | Manager only | n/a |
| 4 | Memory sidebar panel: keep separate or merge into Living Profile? | Merge | `dashboard.html` |
| 5 | Event stream tick-in animation: yes or static? | Yes (200ms slide-in) | `living-profile.html` |
