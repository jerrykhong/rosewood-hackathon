export type SourceType = "GUEST_SHARED" | "STAFF_OBSERVED" | "OPERATIONAL" | "APPROVED_PREFERENCE";
export type Sensitivity = "LOW" | "MEDIUM" | "HIGH";
export type EventSensitivityTag = "operational" | "personalized" | "sensitive" | "never_surface";
export type ConsentClass = "required" | "default_on" | "opt_in" | "opt_in_extra_gate";
export type RetentionPolicy = ConsentClass | "never_surface";
export type AiMode = "live" | "demo";
export type ApprovalState = "NEEDS_REVIEW" | "APPROVED" | "REJECTED" | "BLOCKED_BY_PRIVACY";
export type PrivacyState = "PASS" | "PASS_WITH_NOTES" | "REQUIRES_REVIEW" | "BLOCK";
export type OpportunityState = "PENDING_SIGNAL" | "READY_FOR_DRAFT" | "DRAFT_CREATED" | "APPROVED" | "CLOSED";
export type DispatchState = "PLANNED" | "READY" | "DISPATCHING" | "PARTIAL" | "COMPLETE" | "FAILED" | "BLOCKED_BY_PRIVACY";
export type WorkflowStatus =
  | "SEEDED"
  | "CHECKOUT_RECEIVED"
  | "MEMORY_EXTRACTED"
  | "QUIET_PERIOD_ADVANCED"
  | "OPPORTUNITY_READY"
  | "DRAFT_CREATED"
  | "VOICE_READY"
  | "APPROVED"
  | "EMAIL_READY"
  | "PRIVACY_BLOCKED"
  | "DISPATCH_COMPLETE";

export type StayEventDomain =
  | "PRE_ARRIVAL"
  | "ARRIVAL"
  | "IN_ROOM_SENSOR"
  | "IN_ROOM_TOUCHPAD"
  | "FOOD_AND_BEVERAGE"
  | "SPA_WELLNESS"
  | "CONCIERGE"
  | "PROPERTY_MOVEMENT"
  | "COMMUNICATIONS"
  | "POST_STAY"
  | "CROSS_PROPERTY"
  | "NEVER_CAPTURED_OR_SURFACED";

export type IncomeTier = "high" | "ultra";
export type LifeStage = "young_professional" | "established" | "elder_affluent";
export type TravelParty = "solo" | "couple" | "family" | "group";
export type TripMotivation = "relaxation_wellness" | "culture_exploration" | "status_scene" | "adventure_nature";
export type HomeBase = "major_metro" | "secondary_city" | "international_nonwestern";
export type TripPace = "slow_immersive" | "fast_curated";
export type BucketId = "B01" | "B02" | "B03" | "B04" | "B05" | "B06" | "B07" | "B08" | "B09" | "B10";

export interface Guest {
  id: string;
  displayName: string;
  segment: string;
  homeMarket: string;
  guestToken: string;
  summary: string;
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
  name: string;
  city: string;
  country: string;
  brandNotes: string;
  senseOfPlaceTags: string[];
}

export interface Stay {
  id: string;
  guestId: string;
  propertyId: string;
  arrivalDate: string;
  departureDate: string;
  purpose: string;
  status: "BOOKED" | "IN_HOUSE" | "CHECKED_OUT";
}

export interface StayNote {
  id: string;
  stayId: string;
  sourceType: SourceType;
  authorRole: string;
  body: string;
  sensitivity: Sensitivity;
  createdAt: string;
}

export interface StayEvent {
  id: string;
  guestId: string;
  stayId: string;
  domain: StayEventDomain;
  sourceType: string;
  sensitivityTag: EventSensitivityTag;
  consentClass: ConsentClass;
  payload: Record<string, unknown>;
  occurredAt: string;
  retentionPolicy: RetentionPolicy;
  createdAt: string;
}

export interface Memory {
  id: string;
  guestId: string;
  sourceNoteId?: string;
  sourceEventId?: string;
  sourceType: SourceType;
  category: string;
  summary: string;
  confidence: number;
  usefulnessScore: number;
  sensitivity: Sensitivity;
  approvedForReuse: boolean;
  createdAt: string;
}

export interface ServiceConstraint {
  id: string;
  guestId: string;
  constraintType: "DIETARY_EXCLUSION" | "ACCESSIBILITY" | "COMMUNICATION" | "OPERATIONAL";
  label: string;
  severity: "LOW" | "MEDIUM" | "CRITICAL";
  source: SourceType;
  staffVerified: boolean;
}

export interface ConsentSetting {
  id: string;
  guestId: string;
  relationshipMemoryEnabled: boolean;
  personalizedOutreachEnabled: boolean;
  voiceBriefEnabled: boolean;
  behavioralCapture: boolean;
  crossPropertyMemory: boolean;
  sensitiveSignals: boolean;
  updatedBy: string;
  updatedAt: string;
}

export interface CulturalProgram {
  id: string;
  propertyId: string;
  name: string;
  programType: "BAR" | "CULINARY" | "WELLNESS" | "ART" | "FAMILY" | "ARRIVAL";
  description: string;
  startsAt: string;
  endsAt: string;
  tags: string[];
}

export interface Opportunity {
  id: string;
  guestId: string;
  propertyId: string;
  programId: string;
  triggerType: "QUIET_PERIOD" | "PROGRAM_AVAILABLE" | "BOOKING_SIGNAL";
  status: OpportunityState;
  whyThisGuest: string;
  whyNow: string;
  memoryUsedId: string;
  createdAt: string;
}

export interface LivingProfileAttributes {
  incomeTier: IncomeTier;
  lifeStage: LifeStage;
  travelParty: TravelParty;
  tripMotivation: TripMotivation;
  homeBase: HomeBase;
  tripPace: TripPace;
}

export interface BucketScore {
  bucketId: BucketId;
  label: string;
  score: number;
}

export interface LivingProfile extends LivingProfileAttributes {
  id: string;
  guestId: string;
  primaryBucket: BucketId;
  primaryBucketLabel: string;
  topBucketScores: BucketScore[];
  sourceEventIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RecommendedProperty {
  id: string;
  guestId: string;
  sourceStayId: string;
  bucketId: BucketId;
  propertyId: string;
  rank: number;
  reason: string;
  frequencySignal: number;
  createdAt: string;
}

export interface RecommendationEmail {
  id: string;
  guestId: string;
  bucketId: BucketId;
  recommendedPropertyIds: string[];
  subject: string;
  body: string;
  itinerary: string[];
  approvalState: ApprovalState;
  privacyState: PrivacyState;
  consentState: "SENDABLE" | "WOULD_HAVE_SENT_NOW_BLOCKED";
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
}

export interface OutreachDraft {
  id: string;
  opportunityId: string;
  channel: "email" | "mobile_preview" | "assistant_note";
  subject: string;
  body: string;
  approvalState: ApprovalState;
  privacyState: PrivacyState;
  privacyNotes: string;
  discretionRisk: string;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
}

export interface VoiceBrief {
  id: string;
  draftId: string;
  script: string;
  audioPath: string;
  provider: "elevenlabs" | "local-demo";
  voiceId: string;
  cached: boolean;
  createdAt: string;
}

export interface RoleCard {
  id: string;
  draftId: string;
  role: "Concierge" | "Host" | "Chef/F&B" | "Front Desk" | "Manager";
  know: string;
  do: string;
  doNot: string;
  critical: string;
  source: string;
}

export interface DispatchRun {
  id: string;
  draftId: string;
  requestedBy: string;
  status: DispatchState;
  startedAt: string;
  completedAt?: string;
}

export interface DispatchAction {
  id: string;
  dispatchRunId: string;
  target: string;
  channel: "staff_card" | "voice_brief" | "guest_mobile_preview" | "manager_console";
  summary: string;
  status: "PENDING" | "SENT" | "FAILED" | "BLOCKED";
  payload: Record<string, unknown>;
}

export interface MemoryFeedbackSignal {
  id: string;
  guestId: string;
  dispatchRunId: string;
  signalType: "STAFF_APPROVED" | "STAFF_EDITED" | "DISPATCH_SENT" | "GUEST_PREVIEW_PUBLISHED" | "SERVICE_OUTCOME";
  summary: string;
  source: "staff" | "system" | "guest";
  createdAt: string;
}

export interface TemporalIntelligenceSignal {
  id: string;
  guestId: string;
  workflowName: string;
  lane:
    | "memory"
    | "profile"
    | "discretion"
    | "opportunity"
    | "brief"
    | "email"
    | "dispatch"
    | "feedback"
    | "agent";
  status: "QUEUED" | "RUNNING" | "COMPLETE" | "FAILED";
  summary: string;
  durationMs: number;
  intelligenceScore: number;
  agentSdkTriggered: boolean;
  output: Record<string, unknown>;
  startedAt: string;
  completedAt: string;
}

export interface TimelineEvent {
  id: string;
  guestId: string;
  type: string;
  summary: string;
  metadata: Record<string, unknown>;
  occurredAt: string;
}

export interface WorkflowRun {
  id: string;
  guestId: string;
  workflowId: string;
  runId: string;
  status: WorkflowStatus;
  lastKnownStep: string;
  startedAt: string;
  updatedAt: string;
}

export interface DemoState {
  aiMode: AiMode;
  guests: Guest[];
  properties: Property[];
  stays: Stay[];
  stayNotes: StayNote[];
  stayEvents: StayEvent[];
  memories: Memory[];
  serviceConstraints: ServiceConstraint[];
  consentSettings: ConsentSetting[];
  culturalPrograms: CulturalProgram[];
  opportunities: Opportunity[];
  livingProfiles: LivingProfile[];
  recommendedProperties: RecommendedProperty[];
  recommendationEmails: RecommendationEmail[];
  outreachDrafts: OutreachDraft[];
  voiceBriefs: VoiceBrief[];
  roleCards: RoleCard[];
  dispatchRuns: DispatchRun[];
  dispatchActions: DispatchAction[];
  memoryFeedbackSignals: MemoryFeedbackSignal[];
  temporalIntelligenceSignals: TemporalIntelligenceSignal[];
  timelineEvents: TimelineEvent[];
  workflowRuns: WorkflowRun[];
  heroGuestId: string;
}

export interface GuestBundle {
  guest: Guest;
  consent?: ConsentSetting;
  stays: Stay[];
  notes: StayNote[];
  stayEvents: StayEvent[];
  memories: Memory[];
  serviceConstraints: ServiceConstraint[];
  opportunities: Opportunity[];
  livingProfile?: LivingProfile;
  recommendedProperties: RecommendedProperty[];
  recommendationEmails: RecommendationEmail[];
  drafts: OutreachDraft[];
  voiceBriefs: VoiceBrief[];
  roleCards: RoleCard[];
  dispatchRuns: DispatchRun[];
  dispatchActions: DispatchAction[];
  feedbackSignals: MemoryFeedbackSignal[];
  intelligenceSignals: TemporalIntelligenceSignal[];
  timeline: TimelineEvent[];
  workflow?: WorkflowRun;
  guestPreview?: {
    subject: string;
    body: string;
    source: string;
  };
}
