import { randomBytes } from "node:crypto";
import type { DemoState, LivingProfileAttributes, StayEvent } from "@/lib/shared/types";
import { BUCKET_LABELS, classifyBucket, rankRecommendedProperties } from "@/lib/server/buckets";
import { fixedIso } from "@/lib/server/time";

const heroAttributes: LivingProfileAttributes = {
  incomeTier: "ultra",
  lifeStage: "young_professional",
  travelParty: "couple",
  tripMotivation: "status_scene",
  homeBase: "major_metro",
  tripPace: "fast_curated"
};

export function createSeedState(): DemoState {
  const createdAt = fixedIso(9);
  const heroTopBuckets = classifyBucket(heroAttributes);
  const heroBucket = heroTopBuckets[0];

  const properties = [
    {
      id: "property_hong_kong",
      name: "Rosewood Hong Kong",
      city: "Hong Kong",
      country: "Hong Kong",
      brandNotes: "Urban harbor property with a strong Sense of Place and DarkSide as a jazz-forward evening anchor.",
      senseOfPlaceTags: ["harbor", "jazz", "rare spirits", "design"]
    },
    {
      id: "property_london",
      name: "Rosewood London",
      city: "London",
      country: "United Kingdom",
      brandNotes: "Historic London property with Scarfes Bar as a lively cocktail and jazz destination.",
      senseOfPlaceTags: ["heritage", "cocktails", "live jazz", "art"]
    },
    {
      id: "property_paris",
      name: "Hotel de Crillon, A Rosewood Hotel",
      city: "Paris",
      country: "France",
      brandNotes: "Landmark Paris property suited to art, design, and fashion-led cultural itineraries.",
      senseOfPlaceTags: ["heritage", "fashion", "art", "design"]
    },
    {
      id: "property_mayakoba",
      name: "Rosewood Mayakoba",
      city: "Riviera Maya",
      country: "Mexico",
      brandNotes: "Resort environment for slow, nature-linked luxury and wellness pacing.",
      senseOfPlaceTags: ["wellness", "nature", "lagoon", "family"]
    }
  ];

  const recommendedProperties = rankRecommendedProperties({
    guestId: "guest_first_timer",
    sourceStayId: "stay_sarah_hk_2026_05",
    bucketId: heroBucket.bucketId,
    justStayedPropertyId: "property_hong_kong",
    properties
  });

  return {
    aiMode: process.env.ANTHROPIC_API_KEY ? "live" : "demo",
    heroGuestId: "guest_first_timer",
    guests: [
      {
        id: "guest_first_timer",
        displayName: "Sarah Smith",
        segment: "First-time Rosewood guest",
        homeMarket: "Manhattan",
        guestToken: randomGuestToken(),
        summary: "First-time Rosewood Hong Kong guest celebrating a birthday, with consented signals around DarkSide, jazz, design, and London.",
        createdAt,
        updatedAt: createdAt
      },
      {
        id: "guest_jazz_design",
        displayName: "Elena Marquez",
        segment: "Jazz/design collector",
        homeMarket: "Mexico City",
        guestToken: randomGuestToken(),
        summary: "International design collector who values intimate bar rooms, live jazz, and highly considered service.",
        createdAt,
        updatedAt: createdAt
      },
      {
        id: "guest_family_loyalist",
        displayName: "The Whitaker Family",
        segment: "Family celebration loyalist",
        homeMarket: "Boston",
        guestToken: randomGuestToken(),
        summary: "Multi-generational family traveler who values celebration pacing, connecting rooms, and calm breakfasts.",
        createdAt,
        updatedAt: createdAt
      },
      {
        id: "guest_founder_recovery",
        displayName: "Marcus Chen",
        segment: "Founder/business recovery traveler",
        homeMarket: "San Francisco",
        guestToken: randomGuestToken(),
        summary: "Founder who values fast arrival, quiet rooms, early coffee, and privacy after intense travel.",
        createdAt,
        updatedAt: createdAt
      },
      {
        id: "guest_culinary_collector",
        displayName: "Priya Nair",
        segment: "Culinary collector",
        homeMarket: "Singapore",
        guestToken: randomGuestToken(),
        summary: "Collector of regional dining experiences, market visits, producers, and chef-counter moments.",
        createdAt,
        updatedAt: createdAt
      },
      {
        id: "guest_wellness_retreat",
        displayName: "Avery Brooks",
        segment: "Wellness retreat traveler",
        homeMarket: "Los Angeles",
        guestToken: randomGuestToken(),
        summary: "Sleep-focused guest who values calm arrival, hydration, spa rhythm, and quiet transitions.",
        createdAt,
        updatedAt: createdAt
      },
      {
        id: "guest_art_architecture",
        displayName: "Nadia Laurent",
        segment: "Art/architecture patron",
        homeMarket: "Paris",
        guestToken: randomGuestToken(),
        summary: "Patron interested in architecture tours, local craft, private galleries, and Sense of Place programming.",
        createdAt,
        updatedAt: createdAt
      },
      {
        id: "guest_uhnw_assistant",
        displayName: "R. Sato Household",
        segment: "Assistant-managed UHNW traveler",
        homeMarket: "Tokyo",
        guestToken: randomGuestToken(),
        summary: "Assistant-managed guest profile requiring strict channel preference and manager approval.",
        createdAt,
        updatedAt: createdAt
      },
      {
        id: "guest_competitive_convert",
        displayName: "Isabel Harding",
        segment: "Competitive luxury convert",
        homeMarket: "London",
        guestToken: randomGuestToken(),
        summary: "Frequent luxury traveler who values recognition, continuity, and consistent preferences across properties.",
        createdAt,
        updatedAt: createdAt
      }
    ],
    properties,
    stays: [
      {
        id: "stay_sarah_hk_2026_05",
        guestId: "guest_first_timer",
        propertyId: "property_hong_kong",
        arrivalDate: "2026-05-11",
        departureDate: "2026-05-16",
        purpose: "Birthday stay",
        status: "IN_HOUSE"
      },
      {
        id: "stay_sarah_london_signal_2026_08",
        guestId: "guest_first_timer",
        propertyId: "property_london",
        arrivalDate: "2026-08-14",
        departureDate: "2026-08-17",
        purpose: "London return signal",
        status: "BOOKED"
      }
    ],
    stayNotes: [
      {
        id: "note_birthday_guest_shared",
        stayId: "stay_sarah_hk_2026_05",
        sourceType: "GUEST_SHARED",
        authorRole: "Front Desk",
        body: "Guest profile notes May 16 birthday. Use only discreet recognition; no public surprise.",
        sensitivity: "LOW",
        createdAt
      },
      {
        id: "note_darkside_guest_shared",
        stayId: "stay_sarah_hk_2026_05",
        sourceType: "GUEST_SHARED",
        authorRole: "Concierge",
        body: "Guest replied to pre-arrival concierge note: \"A table at DarkSide. And we love jazz.\"",
        sensitivity: "LOW",
        createdAt
      },
      {
        id: "note_darkside_staff_observed",
        stayId: "stay_sarah_hk_2026_05",
        sourceType: "STAFF_OBSERVED",
        authorRole: "DarkSide host",
        body: "Guest enjoyed the low-lit room and asked whether Rosewood London has a bar with a similar jazz atmosphere.",
        sensitivity: "LOW",
        createdAt
      },
      {
        id: "note_dietary_hard_stop",
        stayId: "stay_sarah_hk_2026_05",
        sourceType: "OPERATIONAL",
        authorRole: "F&B manager",
        body: "No dietary exclusions on file. Ask normally before any prepared tasting menu.",
        sensitivity: "MEDIUM",
        createdAt
      }
    ],
    stayEvents: heroStayEvents(createdAt),
    memories: [],
    serviceConstraints: [],
    consentSettings: [
      {
        id: "consent_guest_first_timer",
        guestId: "guest_first_timer",
        relationshipMemoryEnabled: true,
        personalizedOutreachEnabled: true,
        voiceBriefEnabled: true,
        behavioralCapture: true,
        crossPropertyMemory: true,
        sensitiveSignals: false,
        updatedBy: "guest_mobile_preview",
        updatedAt: createdAt
      },
      {
        id: "consent_guest_jazz_design",
        guestId: "guest_jazz_design",
        relationshipMemoryEnabled: true,
        personalizedOutreachEnabled: true,
        voiceBriefEnabled: true,
        behavioralCapture: true,
        crossPropertyMemory: true,
        sensitiveSignals: false,
        updatedBy: "guest_mobile_preview",
        updatedAt: createdAt
      }
    ],
    culturalPrograms: [
      {
        id: "program_scarfes_jazz_june",
        propertyId: "property_london",
        name: "Scarfes Bar Live Jazz Evening",
        programType: "BAR",
        description: "Cocktails and live jazz in a London room with a strong sense of place and memorable bar atmosphere.",
        startsAt: "2026-06-28T20:00:00.000Z",
        endsAt: "2026-06-28T23:00:00.000Z",
        tags: ["live jazz", "cocktails", "bar", "atmosphere", "design"]
      }
    ],
    livingProfiles: [
      {
        id: "living_profile_guest_first_timer",
        guestId: "guest_first_timer",
        ...heroAttributes,
        primaryBucket: heroBucket.bucketId,
        primaryBucketLabel: BUCKET_LABELS[heroBucket.bucketId],
        topBucketScores: heroTopBuckets,
        sourceEventIds: [
          "event_prearrival_birthday",
          "event_darkside_guest_comment",
          "event_concierge_london_signal",
          "event_cross_property_london_booking"
        ],
        createdAt,
        updatedAt: createdAt
      }
    ],
    recommendedProperties,
    recommendationEmails: [],
    opportunities: [],
    outreachDrafts: [],
    voiceBriefs: [],
    roleCards: [],
    dispatchRuns: [],
    dispatchActions: [],
    memoryFeedbackSignals: [],
    temporalIntelligenceSignals: [],
    timelineEvents: [],
    workflowRuns: []
  };
}

function randomGuestToken(): string {
  return randomBytes(12).toString("hex");
}

function heroStayEvents(createdAt: string): StayEvent[] {
  return [
    stayEvent("event_prearrival_booking", "PRE_ARRIVAL", "CRM_BOOKING", "operational", "required", {
      bookingChannel: "private_travel_advisor",
      roomTier: "Harbour Suite",
      roomNumber: "4101",
      floor: "41",
      partyComposition: "two adults",
      paymentSignal: "Amex Centurion",
      homeMarket: "Manhattan",
      priorRosewoodHistory: false,
      purpose: "birthday stay"
    }),
    stayEvent("event_prearrival_birthday", "PRE_ARRIVAL", "CRM_PROFILE", "personalized", "default_on", {
      occasion: "birthday",
      date: "2026-05-16",
      instruction: "discreet recognition only; no public surprise"
    }),
    stayEvent("event_prearrival_dietary", "PRE_ARRIVAL", "CRM_PROFILE", "operational", "required", {
      dietary: [],
      verification: "no exclusions on file"
    }),
    stayEvent("event_arrival_language", "ARRIVAL", "FRONT_DESK", "operational", "default_on", {
      arrivalMode: "chauffeured transfer",
      roomNumber: "4101",
      roomType: "Harbour Suite",
      floor: "41",
      preferredLanguage: "English",
      welcomeAmenity: "sparkling water and design press"
    }),
    stayEvent("event_touchpad_bar_browse", "IN_ROOM_TOUCHPAD", "ROOM_TABLET", "personalized", "opt_in", {
      screensVisited: ["dining", "DarkSide", "live music calendar"],
      dwellSeconds: 146
    }),
    stayEvent("event_sensor_lighting", "IN_ROOM_SENSOR", "ROOM_CONTROLS", "personalized", "opt_in", {
      lightingScene: "low warm",
      thermostatCelsius: 21
    }),
    stayEvent("event_dnd_pattern", "IN_ROOM_SENSOR", "ROOM_CONTROLS", "sensitive", "opt_in_extra_gate", {
      dndEnabledLateEvening: true,
      policy: "manager-visible only"
    }),
    stayEvent("event_darkside_guest_comment", "FOOD_AND_BEVERAGE", "GUEST_SHARED", "personalized", "default_on", {
      venue: "DarkSide",
      quoteSummary: "A table at DarkSide. And we love jazz."
    }),
    stayEvent("event_darkside_spirits", "FOOD_AND_BEVERAGE", "POS_SERVICE", "personalized", "default_on", {
      venue: "DarkSide",
      selection: "Negroni and live jazz table",
      serviceNote: "asked about comparable atmospheric hotel bars in London"
    }),
    stayEvent("event_dish_modification", "FOOD_AND_BEVERAGE", "FNB_SERVICE", "operational", "required", {
      modification: "none requested",
      severity: "normal"
    }),
    stayEvent("event_spa_declined", "SPA_WELLNESS", "SPA_DESK", "personalized", "default_on", {
      requested: "short recovery treatment options",
      accepted: false,
      reasonShared: "schedule too full"
    }),
    stayEvent("event_concierge_london_signal", "CONCIERGE", "STAFF_NOTE", "personalized", "default_on", {
      request: "London rooms with live music and design point of view",
      acceptedRecommendation: "Scarfes Bar to research for next trip"
    }),
    stayEvent("event_keycard_late_return", "PROPERTY_MOVEMENT", "KEY_CARD", "sensitive", "opt_in_extra_gate", {
      lateReturnWindow: "after midnight",
      policy: "block from guest-facing personalization"
    }),
    stayEvent("event_whatsapp_arrival", "COMMUNICATIONS", "WHATSAPP", "operational", "default_on", {
      messageType: "arrival coordination",
      channelPreference: "assistant for logistics, direct for in-stay concierge"
    }),
    stayEvent("event_poststay_nps", "POST_STAY", "SURVEY", "personalized", "default_on", {
      nps: 10,
      compliment: "bar team made the stay feel connected to the city"
    }),
    stayEvent("event_cross_property_london_booking", "CROSS_PROPERTY", "ROSEWOOD_CRM", "personalized", "opt_in", {
      property: "Rosewood London",
      dates: "2026-08-14 to 2026-08-17",
      overlap: "Scarfes live jazz evening"
    }),
    stayEvent("event_social_guest_shared", "CROSS_PROPERTY", "GUEST_SHARED_SOCIAL", "personalized", "opt_in", {
      postType: "guest-shared public design fair itinerary",
      city: "London"
    }),
    stayEvent("event_never_relationship_inference", "NEVER_CAPTURED_OR_SURFACED", "POLICY_FILTER", "never_surface", "opt_in_extra_gate", {
      rejectedInference: "do not infer relationship status from two-adult travel"
    })
  ].map((event) => ({ ...event, createdAt }));
}

function stayEvent(
  id: string,
  domain: StayEvent["domain"],
  sourceType: string,
  sensitivityTag: StayEvent["sensitivityTag"],
  consentClass: StayEvent["consentClass"],
  payload: Record<string, unknown>
): Omit<StayEvent, "createdAt"> {
  return stayEventForGuest(id, "guest_first_timer", "stay_sarah_hk_2026_05", domain, sourceType, sensitivityTag, consentClass, payload);
}

function stayEventForGuest(
  id: string,
  guestId: string,
  stayId: string,
  domain: StayEvent["domain"],
  sourceType: string,
  sensitivityTag: StayEvent["sensitivityTag"],
  consentClass: StayEvent["consentClass"],
  payload: Record<string, unknown>
): Omit<StayEvent, "createdAt"> {
  return {
    id,
    guestId,
    stayId,
    domain,
    sourceType,
    sensitivityTag,
    consentClass,
    payload,
    occurredAt: fixedIso(10),
    retentionPolicy: sensitivityTag === "never_surface" ? "never_surface" : consentClass
  };
}
