import type { BucketId, PrivacyState } from "@/lib/shared/types";

export type DesignStage = "arrived" | "memory" | "opportunity" | "draft" | "voiced" | "approved" | "dispatched";

export type FlowActionId = "checkout" | "fast" | "draft" | "voice" | "approve" | "dispatch" | "email" | "block";

export type DesignSensitivity = "operational" | "personalized" | "sensitive";

export interface BusyState {
  label: string;
  copy: string;
}

export interface DesignBucket {
  id: BucketId;
  label: string;
  primaryScore: number;
  secondary: {
    id: BucketId;
    label: string;
    score: number;
  };
}

export interface DesignStay {
  property: string;
  suite: string;
  checkedOut: string;
  purpose: string;
}

export interface DesignAttributes {
  income: string;
  stage: string;
  party: string;
  motive: string;
  home: string;
  pace: string;
}

export interface DesignSignal {
  label: string;
  title: string;
  source: string;
}

export interface DesignEvent {
  domain: string;
  text: string;
  sensitivity: DesignSensitivity;
  when: string;
  redacted?: boolean;
}

export interface DesignMemory {
  text: string;
  source: string;
  confidence: number;
}

export interface DesignOpportunity {
  property: string;
  moment: string;
  why: string;
  reason: string;
}

export interface DesignDraft {
  subject: string;
  body: string;
  tone: string;
  channel: string;
  privacyVerdict: PrivacyState;
  privacyNotes: string;
}

export interface DesignRoleCard {
  role: string;
  know: string;
  do: string;
  doNot: string;
  critical: string;
  source: string;
}

export interface DesignVoice {
  script: string;
  duration: string;
}

export interface DesignEmail {
  subject: string;
  body: string;
  itinerary: string[];
  property: string;
}

export interface DesignGuestOverlay {
  initials: string;
  city: string;
  archetype: string;
  bucket: DesignBucket;
  stay: DesignStay;
  attributes: DesignAttributes;
  signature: DesignSignal;
  constraint: DesignSignal;
  events: DesignEvent[];
  rejectedInferences: string[];
  memories: DesignMemory[];
  opportunity: DesignOpportunity;
  draft: DesignDraft;
  roleCards: DesignRoleCard[];
  voice: DesignVoice;
  email: DesignEmail;
}

export interface DesignGuest extends DesignGuestOverlay {
  id: string;
  name: string;
  segment: string;
  homeMarket: string;
  summary: string;
}

export interface FlowButtonState {
  id: FlowActionId;
  label: string;
  icon: string;
  primary: boolean;
  disabled: boolean;
  danger?: boolean;
}
