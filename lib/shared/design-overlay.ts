import type { DesignGuestOverlay } from "@/components/memory-console/types";

export const DESIGN_OVERLAYS: Record<string, DesignGuestOverlay> = {
  guest_first_timer: {
    initials: "SS",
    city: "Manhattan",
    archetype: "First-time Rosewood guest",
    bucket: {
      id: "B10",
      label: "Next-Gen Inheritor",
      primaryScore: 91,
      secondary: { id: "B01", label: "Young Power Couple", score: 74 }
    },
    stay: {
      property: "Rosewood Hong Kong",
      suite: "Room 4101 · Harbour Suite",
      checkedOut: "checking out today",
      purpose: "Birthday stay"
    },
    attributes: {
      income: "Ultra",
      stage: "Young pro",
      party: "Two adults",
      motive: "Status + culture",
      home: "Major metro",
      pace: "Fast curated"
    },
    signature: {
      label: "Signature signal",
      title: "DarkSide — a table, live jazz, and a room with atmosphere.",
      source: "Guest-shared pre-arrival reply"
    },
    constraint: {
      label: "First-timer threshold",
      title: "Birthday recognition must be discreet. No public surprise, no over-familiarity.",
      source: "Discretion policy · manager-visible"
    },
    events: [
      { domain: "Pre-arrival", text: "First Rosewood booking: Hong Kong, harbour suite, five nights.", sensitivity: "operational", when: "5d" },
      { domain: "Occasion", text: "May 16 birthday noted; discreet recognition only.", sensitivity: "personalized", when: "5d" },
      { domain: "Pre-arrival", text: "Manhattan address, Amex Centurion, two adults.", sensitivity: "operational", when: "5d" },
      { domain: "Concierge", text: "Guest replied: “A table at DarkSide. And we love jazz.”", sensitivity: "personalized", when: "48h" },
      { domain: "Arrival", text: "Private transfer; quiet arrival, minimal conversation.", sensitivity: "operational", when: "2d" },
      { domain: "Touchpad", text: "Viewed DarkSide and live music calendar.", sensitivity: "personalized", when: "2d" },
      { domain: "In-room", text: "Low warm lighting scene saved.", sensitivity: "personalized", when: "1d" },
      { domain: "F&B", text: "DarkSide table held through the first jazz set.", sensitivity: "personalized", when: "1d" },
      { domain: "Concierge", text: "Asked whether London has a similarly atmospheric Rosewood bar.", sensitivity: "personalized", when: "23h" },
      { domain: "Movement", text: "Late return after midnight.", sensitivity: "sensitive", when: "last night", redacted: true },
      { domain: "Cross-property", text: "London dates overlap a Scarfes jazz residency.", sensitivity: "personalized", when: "now" }
    ],
    rejectedInferences: [
      "Relationship status from two-adult travel.",
      "Net worth from card and suite tier.",
      "Late-night routine from key-card movement.",
      "Origin or nationality from name pattern."
    ],
    memories: [
      { text: "Guest values live jazz, low-lit design, and atmospheric hotel bars.", source: "Guest Shared", confidence: 0.94 },
      { text: "Guest responds to minimalist craft and rooms with a strong design point of view.", source: "Staff Observed", confidence: 0.87 }
    ],
    opportunity: {
      property: "Rosewood London",
      moment: "Scarfes Bar — Friday after dark",
      why: "Sarah's birthday stay created a warm, consented reason to remember the first visit. The reusable thread remains DarkSide and live jazz.",
      reason: "Guest-shared occasion and guest-shared bar signal."
    },
    draft: {
      subject: "A note before London — Scarfes after dark",
      body: "Sarah — it was a pleasure to welcome you at Rosewood Hong Kong. If London is still ahead, Scarfes Bar has a live jazz evening that may feel close to the DarkSide atmosphere you told us you enjoyed. We would be glad to hold a quiet table, only if it suits.",
      tone: "Warm, restrained",
      channel: "Email",
      privacyVerdict: "PASS_WITH_NOTES",
      privacyNotes: "Uses guest-shared concierge reply and approved cross-property program data. Avoids card, suite, and movement signals."
    },
    roleCards: [
      { role: "Concierge", know: "First Rosewood stay, birthday stay. Safe thread: DarkSide and live jazz, guest-shared.", do: "Offer Scarfes naturally if London comes up.", doNot: "Do not imply tracking or mention internal scoring.", critical: "Keep it first-timer light.", source: "Guest reply, 48h pre-arrival." },
      { role: "Host (London)", know: "Scarfes may feel familiar because of the Hong Kong jazz signal.", do: "Welcome by name and keep the table quiet.", doNot: "Do not say “we noticed” or “the system saw.”", critical: "No sensitive movement details.", source: "Cross-property approved memory." },
      { role: "Chef / F&B", know: "No dietary exclusions are on file.", do: "Ask normally before any prepared tasting menu.", doNot: "Do not invent preferences from one bar visit.", critical: "No allergy assumption.", source: "Operational profile." },
      { role: "Front Desk", know: "First-time Rosewood guest; birthday is today.", do: "Wish her happy birthday only if the moment is private.", doNot: "Do not overstate familiarity.", critical: "No public surprise.", source: "Guest profile + approved memory." },
      { role: "Manager", know: "This is the demo wedge: first-timer memory that becomes staff action.", do: "Approve only source-grounded language.", doNot: "Do not approve copy that uses card, suite, or movement signals.", critical: "Staff approval before guest-facing copy.", source: "Discretion: PASS_WITH_NOTES." }
    ],
    voice: {
      script: "Quick brief on Sarah Smith. First-time Rosewood guest, birthday stay in Hong Kong. Keep recognition discreet. The only future thread is what she shared: DarkSide, jazz, atmosphere. Do not mention card, suite tier, or late movement.",
      duration: "0:24"
    },
    email: {
      subject: "Your next Rosewood moment: London awaits",
      body: "Sarah — it was a pleasure to welcome you at Rosewood Hong Kong for your birthday stay. If London is on your calendar, we sketched a quiet three days around the live music and atmosphere you told us you enjoyed at DarkSide. Scarfes Bar has a jazz evening that may feel familiar, and Rosewood London would be glad to hold the thread lightly.",
      itinerary: ["Day 1 — Arrive at Rosewood London and keep the evening unhurried", "Day 2 — A short design-gallery route, then Scarfes Bar live jazz", "Day 3 — A slow Rosewood London morning with concierge-held options only if useful"],
      property: "Rosewood London"
    }
  },
  guest_jazz_design: {
    initials: "EM",
    city: "Mexico City",
    archetype: "Jazz / Design Collector",
    bucket: {
      id: "B10",
      label: "Next-Gen Inheritor",
      primaryScore: 91,
      secondary: { id: "B01", label: "Young Power Couple", score: 74 }
    },
    stay: {
      property: "Rosewood Hong Kong",
      suite: "Room 4101 · Harbour Suite",
      checkedOut: "2 days ago",
      purpose: "Anniversary stay"
    },
    attributes: {
      income: "Ultra",
      stage: "Young pro",
      party: "Couple",
      motive: "Status + culture",
      home: "Major metro",
      pace: "Fast curated"
    },
    signature: {
      label: "Signature signal",
      title: "DarkSide — live jazz, rare scotch, low-lit design.",
      source: "Guest-shared comment + sommelier note"
    },
    constraint: {
      label: "Critical — service-essential",
      title: "No onions, pickles, or tomatoes.",
      source: "F&B operational record · staff verified"
    },
    events: [
      { domain: "Pre-arrival", text: "Suite tier, direct channel.", sensitivity: "operational", when: "3d" },
      { domain: "Pre-arrival", text: "Dietary noted — no onions, pickles, tomatoes.", sensitivity: "operational", when: "3d" },
      { domain: "Arrival", text: "Private car, with companion.", sensitivity: "operational", when: "2d" },
      { domain: "In-room", text: "Thermostat held at 19°C overnight.", sensitivity: "personalized", when: "2d" },
      { domain: "Touchpad", text: "Browsed Scarfes Bar London info ×2.", sensitivity: "personalized", when: "1d" },
      { domain: "F&B", text: "DarkSide — rare scotch + vintage cigar pairing.", sensitivity: "personalized", when: "1d" },
      { domain: "F&B", text: "Repeat order: same scotch, second night.", sensitivity: "personalized", when: "1d" },
      { domain: "Concierge", text: "Asked: “atmospheric bars in London?”", sensitivity: "personalized", when: "23h" },
      { domain: "Movement", text: "Late return, 1:14 AM.", sensitivity: "sensitive", when: "last night", redacted: true },
      { domain: "Observation", text: "Admired Japanese carpentry in lobby.", sensitivity: "personalized", when: "14h" }
    ],
    rejectedInferences: [
      "Relationship dynamics with travel companion.",
      "Likely income tier inferred from spirit selection.",
      "Travel motivation inferred from late-night movement.",
      "National-origin inference from name pattern."
    ],
    memories: [
      { text: "Affinity for atmospheric, low-lit hotel bars with live jazz.", source: "Guest-shared comment + sommelier note", confidence: 0.92 },
      { text: "Vintage spirits (peated scotch, aged rye) over modern cocktails.", source: "Two repeat F&B selections", confidence: 0.88 },
      { text: "Design-led architecture and craft details.", source: "Lobby staff observation", confidence: 0.71 }
    ],
    opportunity: {
      property: "Rosewood London",
      moment: "Scarfes Bar — Friday after dark",
      why: "Live jazz program returns 14 June. Guest's earlier London search overlaps the residency window.",
      reason: "Guest-shared interest, prior approved preference."
    },
    draft: {
      subject: "A note before London — Scarfes after dark",
      body: "If London is still on the calendar, the live jazz residency at Scarfes Bar returns on the 14th. We've held a quiet table for two with a vintage rye flight, on the chance the evening fits. No reply needed — Manuel will confirm closer to the date.",
      tone: "Warm, concise",
      channel: "Email",
      privacyVerdict: "PASS_WITH_NOTES",
      privacyNotes: "Source-grounded on guest-shared comment. Avoids any reference to in-property movement signals."
    },
    roleCards: [
      { role: "Concierge", know: "First request to Manuel about London bars.", do: "Hold a quiet table for two on the residency night.", doNot: "Reference late-night returns or companion details.", critical: "No onions / pickles / tomatoes if a dish is offered.", source: "Guest-shared comment, 23h ago." },
      { role: "Host (London)", know: "Returning Rosewood guest, jazz affinity.", do: "Greet by name; mention the residency, not the system.", doNot: "Do not say ‘we noticed’ or ‘we saw.’", critical: "Allergen note on file — surface to F&B before arrival.", source: "Cross-property memory, manager-approved." },
      { role: "Chef / F&B", know: "Aged peated scotch preference confirmed twice.", do: "Suggest the rye flight; have a clean palate option ready.", doNot: "Do not push a tasting menu.", critical: "No onions, pickles, tomatoes — hard.", source: "F&B operational record." },
      { role: "Front Desk", know: "Likely late check-in if the residency runs.", do: "Pre-key, offer quiet route to suite.", doNot: "Discuss arrival timing in public areas.", critical: "Companion is not on the room — courtesy only.", source: "Booking + concierge note." },
      { role: "Manager", know: "Cross-property continuity moment — first since HK stay.", do: "Approve before Manuel reaches out.", doNot: "Do not auto-send. Discretion check passed with notes.", critical: "If guest declines, mark memory feedback negative.", source: "Discretion verdict: PASS_WITH_NOTES." }
    ],
    voice: {
      script: "Quick brief on Elena Marquez. She's a returning guest from Hong Kong — jazz, design, vintage spirits. Manuel is reaching out about the Scarfes residency on the 14th. Allergens are on file. Greet by name; don't mention how we know. Manager approval is in place.",
      duration: "0:24"
    },
    email: {
      subject: "Three days in London — if you find the time",
      body: "Elena — it's been a few months since Hong Kong. If a London stop is in the calendar this summer, we've sketched a slow three days you might enjoy: a quiet morning at the Royal Academy, a chef's-counter dinner at Lyle's, and the live residency at Scarfes Bar to close. Rooms at Rosewood London are kept warm for you on any of these dates.\n\nNo reply needed — Manuel will follow up if it suits.",
      itinerary: ["Day 1 — Royal Academy + private viewing", "Day 2 — Lyle's chef's counter", "Day 3 — Scarfes Bar live jazz residency"],
      property: "Rosewood London"
    }
  },
  guest_founder_recovery: {
    initials: "MC",
    city: "San Francisco",
    archetype: "Founder · Business Recovery",
    bucket: {
      id: "B04",
      label: "Founder Recovery Traveler",
      primaryScore: 88,
      secondary: { id: "B09", label: "Elder Affluent Ritualist", score: 41 }
    },
    stay: {
      property: "Rosewood São Paulo",
      suite: "Garden Suite 22",
      checkedOut: "yesterday",
      purpose: "Post-board recovery"
    },
    attributes: {
      income: "Ultra",
      stage: "Established",
      party: "Solo",
      motive: "Relaxation",
      home: "Major metro",
      pace: "Slow immersive"
    },
    signature: {
      label: "Signature signal",
      title: "Frictionless arrival. Coffee before contact.",
      source: "Front-desk note + in-room sensor"
    },
    constraint: {
      label: "Critical — do not violate",
      title: "No fragrant amenities. Do not approach for upsells.",
      source: "Guest-stated on prior stay · staff verified"
    },
    events: [
      { domain: "Pre-arrival", text: "Booking via assistant; arrival within 2h of landing.", sensitivity: "operational", when: "4d" },
      { domain: "Arrival", text: "Curbside check-in, luggage to room before signature.", sensitivity: "operational", when: "3d" },
      { domain: "In-room", text: "Espresso, 6:20 AM, every morning.", sensitivity: "personalized", when: "3d" },
      { domain: "In-room", text: "DND active 22:00–06:00.", sensitivity: "personalized", when: "3d" },
      { domain: "Concierge", text: "Declined all recommendations politely.", sensitivity: "personalized", when: "2d" },
      { domain: "Spa", text: "Two morning swims, no spa booking.", sensitivity: "personalized", when: "2d" },
      { domain: "Communications", text: "Single email request — “no calls to the room.”", sensitivity: "operational", when: "1d" }
    ],
    rejectedInferences: [
      "Stress level inferred from late-evening light state.",
      "Health condition inferred from spa abstention.",
      "Travel-companion absence as relationship signal."
    ],
    memories: [
      { text: "Frictionless arrival is the gesture — quiet room, pre-keyed, coffee staged.", source: "Front-desk observation + in-room sensor", confidence: 0.94 },
      { text: "Declines upsells; values single-channel email communication.", source: "Concierge log + guest message", confidence: 0.9 }
    ],
    opportunity: {
      property: "Rosewood São Paulo (next stay)",
      moment: "Pre-arrival recovery routine",
      why: "Returns in 6 weeks for a board day. Same room tier requested via assistant.",
      reason: "Operational; no behavioral inference required."
    },
    draft: {
      subject: "Your room, the way it was",
      body: "Marcus — your room and morning espresso will be set the same way as last time. We will not call. Anything else, by email.",
      tone: "Plain, short",
      channel: "Email",
      privacyVerdict: "PASS",
      privacyNotes: "Operational record only. No behavioral inference surfaced."
    },
    roleCards: [
      { role: "Front Desk", know: "Pre-key. Luggage up before signature.", do: "Mention coffee is ready in the room.", doNot: "Do not offer the spa or amenity tour.", critical: "No fragrant amenities in the suite.", source: "Prior stay record." },
      { role: "Host", know: "Single-email guest. Calls are a violation.", do: "Send the confirmation by email, then stop.", doNot: "Do not call to confirm.", critical: "Strict do-not-disturb 22:00–06:00.", source: "Guest-stated preference." },
      { role: "Chef / F&B", know: "Espresso 6:20 AM, every morning.", do: "Stage it cold-brew style if early checkout.", doNot: "Do not recommend the tasting menu.", critical: "Allergens — none on file. Confirm at arrival.", source: "In-room sensor + guest note." },
      { role: "Concierge", know: "Politely declines all recommendations.", do: "Do not offer recommendations unless asked.", doNot: "Do not push DarkSide / restaurants / shows.", critical: "Respond only when written to.", source: "Concierge log, 3 declines on last stay." },
      { role: "Manager", know: "Operational gesture, low risk.", do: "Approve. Mark dispatched.", doNot: "Do not voice-brief — written only.", critical: "If guest extends stay, do not surface.", source: "Discretion: PASS." }
    ],
    voice: {
      script: "Marcus Chen returns in six weeks. Same room, same espresso routine. Do not call him. Email-only. Discretion check passed clean.",
      duration: "0:16"
    },
    email: {
      subject: "Three quiet days, when you can",
      body: "Marcus — when the next window opens, Rosewood São Paulo will be ready exactly as before. We've also held a quiet stretch at Rosewood Phuket on the same terms — espresso at six twenty, no calls, no greeting. For whenever the calendar allows.",
      itinerary: ["Day 1 — São Paulo, garden suite, no contact", "Day 2 — Phuket, pavilion held in pencil", "Day 3 — Slow return, room held"],
      property: "Rosewood Phuket"
    }
  },
  guest_family_loyalist: {
    initials: "WF",
    city: "Boston",
    archetype: "Family Celebration Loyalist",
    bucket: {
      id: "B03",
      label: "Family Legacy Traveler",
      primaryScore: 84,
      secondary: { id: "B09", label: "Elder Affluent Ritualist", score: 62 }
    },
    stay: {
      property: "Rosewood Castiglion del Bosco",
      suite: "Farmhouse Villas 14–15, connecting",
      checkedOut: "3 days ago",
      purpose: "Matriarch's 70th birthday"
    },
    attributes: {
      income: "Ultra",
      stage: "Multi-gen",
      party: "Family (5)",
      motive: "Culture exploration",
      home: "Major metro",
      pace: "Slow immersive"
    },
    signature: {
      label: "Signature signal",
      title: "Connecting farmhouses. Quiet 7:30 AM breakfast on the terrace. Grandson reads in the library.",
      source: "Front-desk observation + housekeeping note"
    },
    constraint: {
      label: "Critical — allergen",
      title: "Tree-nut allergy — grandson, age 8. Epi-pen in farmhouse 14.",
      source: "Pre-arrival CRM · medical record"
    },
    events: [
      { domain: "Pre-arrival", text: "Anniversary flag — matriarch turns 70.", sensitivity: "operational", when: "5d" },
      { domain: "Pre-arrival", text: "Allergen — tree-nut, grandson.", sensitivity: "operational", when: "5d" },
      { domain: "Arrival", text: "Five travelers, connecting farmhouses requested.", sensitivity: "operational", when: "4d" },
      { domain: "F&B", text: "Breakfast at 7:30 AM, terrace table by the cypress.", sensitivity: "personalized", when: "3d" },
      { domain: "Concierge", text: "Asked about a private olive-oil tasting.", sensitivity: "personalized", when: "3d" },
      { domain: "Observation", text: "Grandson read in the library for two hours.", sensitivity: "personalized", when: "2d" },
      { domain: "Communications", text: "Daughter requested birthday plate without surprise.", sensitivity: "personalized", when: "2d" }
    ],
    rejectedInferences: [
      "Family relationship dynamics (grandparent vs. parent authority).",
      "Religious or cultural affiliation inferred from ceremony interest.",
      "Health inference of matriarch from breakfast pace."
    ],
    memories: [
      { text: "Quiet, anchored mornings. Terrace table by the cypress, 7:30 AM.", source: "F&B log, three mornings", confidence: 0.93 },
      { text: "Cultural depth — olive-oil tasting, library time for the grandson.", source: "Concierge note + observation", confidence: 0.86 },
      { text: "Birthday gestures are wanted, but discreet — no surprises.", source: "Family-stated request", confidence: 0.95 }
    ],
    opportunity: {
      property: "Rosewood Castiglion del Bosco",
      moment: "Next anniversary — 71st in September",
      why: "Family signaled intent to return for the matriarch's 71st during the vendemmia. Same routine, plus a private fresco hour for the grandson with the estate conservator.",
      reason: "Family-stated, manager-approved."
    },
    draft: {
      subject: "A quieter celebration — the estate in September",
      body: "We've sketched September's calendar in pencil — the same terrace table, the same connecting farmhouses, and a private fresco hour for your grandson with our estate conservator if it would please him. Tree-nut precautions remain on file at every table. The 71st should feel exactly like the 70th, only one year warmer.",
      tone: "Warm, ceremonial",
      channel: "Email",
      privacyVerdict: "PASS_WITH_NOTES",
      privacyNotes: "Allergen referenced as operational; library observation generalized to ‘a quiet hour.’"
    },
    roleCards: [
      { role: "Front Desk", know: "Five guests, connecting farmhouses 14 & 15.", do: "Pre-key both villas; route luggage together.", doNot: "Do not separate the families at check-in.", critical: "Epi-pen in farmhouse 14 — confirm on arrival.", source: "Pre-arrival CRM." },
      { role: "Host", know: "Matriarch turns 71. No surprises.", do: "Greet by family name; mark the day quietly.", doNot: "Do not stage a public celebration.", critical: "Daughter is the decision-maker on gestures.", source: "Family-stated request." },
      { role: "Chef / F&B", know: "Breakfast 7:30 AM, terrace by the cypress, three mornings.", do: "Same menu; prepare a discreet birthday plate.", doNot: "No nuts anywhere on the table.", critical: "Tree-nut allergy — grandson. Hard stop.", source: "Medical record + F&B log." },
      { role: "Concierge", know: "Olive-oil tasting was a highlight last visit.", do: "Offer a fresco hour with the conservator for the grandson.", doNot: "Do not over-program the family.", critical: "Estate kitchen must clear allergens for any tasting.", source: "Concierge note + library observation." },
      { role: "Manager", know: "Annual return is the relationship.", do: "Clear the note. Send by email; brief new staff in voice.", doNot: "Do not push spa, jewellery, or upsells.", critical: "If allergen exposure occurs, escalate immediately.", source: "Discretion: PASS_WITH_NOTES." }
    ],
    voice: {
      script: "The Whitaker family returns to Castiglion del Bosco in September for the matriarch's 71st. Connecting farmhouses 14 and 15. Quiet birthday — no surprises. Tree-nut allergy for the grandson is on file at every table. Offer the fresco hour through the daughter, who is the decision-maker.",
      duration: "0:22"
    },
    email: {
      subject: "September on the estate, in pencil",
      body: "The same terrace table is held in pencil for September. Olive-oil and a fresco hour are arranged. Your grandson's allergen note is on file at every venue. The 71st should feel familiar.",
      itinerary: ["Day 1 — Arrival, connecting farmhouses, quiet evening", "Day 2 — Olive-oil tasting, fresco hour with the conservator", "Day 3 — Family breakfast, birthday plate by the cypress"],
      property: "Rosewood Castiglion del Bosco"
    }
  },
  guest_uhnw_assistant: {
    initials: "RS",
    city: "Tokyo",
    archetype: "Assistant-Managed UHNW",
    bucket: {
      id: "B07",
      label: "Assistant-Managed UHNW",
      primaryScore: 96,
      secondary: { id: "B06", label: "Art / Architecture Patron", score: 58 }
    },
    stay: {
      property: "Rosewood Mayakoba",
      suite: "Beachfront Casita 8",
      checkedOut: "5 days ago",
      purpose: "Private retreat"
    },
    attributes: {
      income: "Ultra",
      stage: "Established",
      party: "Solo",
      motive: "Status + privacy",
      home: "Major metro",
      pace: "Slow immersive"
    },
    signature: {
      label: "Signature signal",
      title: "All contact via assistant Emi Watanabe. Never direct.",
      source: "Booking note · contract clause"
    },
    constraint: {
      label: "Critical — channel",
      title: "Do not contact the household directly. Emi is the only channel.",
      source: "Booking contract · enforced"
    },
    events: [
      { domain: "Pre-arrival", text: "Booking via Emi Watanabe (assistant).", sensitivity: "operational", when: "1w" },
      { domain: "Arrival", text: "Drove herself; no staff greeting requested.", sensitivity: "operational", when: "6d" },
      { domain: "In-room", text: "DND on for 38 of 48 hours.", sensitivity: "personalized", when: "5d" },
      { domain: "Spa", text: "Single 9 AM massage, by name, twice.", sensitivity: "personalized", when: "5d" },
      { domain: "Concierge", text: "All requests by note left at desk.", sensitivity: "personalized", when: "4d" }
    ],
    rejectedInferences: [
      "Marital status inferred from solo travel.",
      "Health condition inferred from DND duration.",
      "Wealth tier inferred from booking channel."
    ],
    memories: [
      { text: "All outreach must route through Emi. No direct guest contact.", source: "Booking contract", confidence: 1.0 },
      { text: "Same 9 AM massage with the same practitioner.", source: "Spa log, two repeats", confidence: 0.91 }
    ],
    opportunity: {
      property: "Rosewood Mayakoba",
      moment: "Next-stay brief for Emi",
      why: "Emi has requested a discreet brief ahead of a possible August stay.",
      reason: "Assistant-channel request, staff brief only."
    },
    draft: {
      subject: "Brief for Emi — Mayakoba, August",
      body: "Emi — here's the operational brief for the Sato household's August window. Beachfront casita 8 is held. Drive-in arrival, no greeting. The 9 AM spa block with Mariana is reserved Tuesday and Thursday. No room calls. Direct any updates to me by email.",
      tone: "Direct, operational",
      channel: "Email · to assistant",
      privacyVerdict: "PASS",
      privacyNotes: "Routes through approved channel. No guest-facing copy generated."
    },
    roleCards: [
      { role: "Manager", know: "All contact via Emi. Strict.", do: "Approve assistant brief; do not surface to guest.", doNot: "Do not generate guest-facing copy.", critical: "Any direct guest contact is a contract violation.", source: "Booking contract." },
      { role: "Front Desk", know: "Drives herself. No greeting.", do: "Have key available at desk in a sealed envelope.", doNot: "Do not approach at curbside.", critical: "Address only through the assistant unless addressed first.", source: "Prior stay record." },
      { role: "Concierge", know: "Requests come as written notes.", do: "Respond in writing, left at the desk.", doNot: "Do not call the room.", critical: "Do not anticipate; wait for the note.", source: "Concierge log." },
      { role: "Chef / F&B", know: "Single spa-day breakfast routine.", do: "Stage the tray on the patio at 8:15 AM.", doNot: "Do not enter; knock once and retreat.", critical: "Allergens — none on file. Emi to confirm.", source: "Housekeeping observation." },
      { role: "Host", know: "Host role is silent for this household.", do: "Stand back; respond only if directly addressed.", doNot: "Do not greet, do not narrate the property.", critical: "If guest speaks, mirror her brevity.", source: "Discretion: PASS." }
    ],
    voice: {
      script: "R. Sato Household returns to Mayakoba in August, channel through Emi Watanabe. Casita 8 held. No greeting, no room calls, no surprises. Spa block at 9 AM, Mariana, Tuesday and Thursday. All staff: silent and responsive only.",
      duration: "0:20"
    },
    email: {
      subject: "[Internal — never sent to guest]",
      body: "This is the assistant brief, not a guest email. Guest-facing recommendation withheld by policy.",
      itinerary: [],
      property: "—"
    }
  },
  guest_competitive_convert: {
    initials: "IH",
    city: "London",
    archetype: "Competitive Luxury Convert",
    bucket: {
      id: "B08",
      label: "Competitive Luxury Convert",
      primaryScore: 79,
      secondary: { id: "B04", label: "Founder Recovery Traveler", score: 53 }
    },
    stay: {
      property: "Rosewood Vienna",
      suite: "Palais Suite 31",
      checkedOut: "1 week ago",
      purpose: "First Rosewood stay"
    },
    attributes: {
      income: "Ultra",
      stage: "Established",
      party: "Couple",
      motive: "Status + recognition",
      home: "Major metro",
      pace: "Fast curated"
    },
    signature: {
      label: "Signature signal",
      title: "Tested us against a prior loyalty. Asked twice if we'd remember.",
      source: "Front-desk conversation · staff-recorded"
    },
    constraint: {
      label: "Critical — preference",
      title: "Citrus oil allergy. No fragrant amenities in suite.",
      source: "Pre-arrival CRM · staff verified"
    },
    events: [
      { domain: "Pre-arrival", text: "First stay with us; loyalty signal from a competitor.", sensitivity: "operational", when: "10d" },
      { domain: "Arrival", text: "Asked at check-in: “Will you remember me?”", sensitivity: "personalized", when: "9d" },
      { domain: "In-room", text: "Removed all amenities herself, set aside on counter.", sensitivity: "personalized", when: "9d" },
      { domain: "Observation", text: "Studied lobby's Japanese carpentry; asked twice.", sensitivity: "personalized", when: "8d" },
      { domain: "Concierge", text: "Requested a private gallery contact for Albertina.", sensitivity: "personalized", when: "7d" }
    ],
    rejectedInferences: [
      "Brand-switching motivation inferred from competitor comment.",
      "Status anxiety inferred from “remember me” question.",
      "Allergy severity inferred from amenity removal pattern."
    ],
    memories: [
      { text: "Tests recognition. Recognition is the gesture.", source: "Front-desk recording", confidence: 0.89 },
      { text: "Architecture and craft interest — Japanese carpentry observed twice.", source: "Lobby observation", confidence: 0.82 }
    ],
    opportunity: {
      property: "Rosewood Vienna",
      moment: "Welcome-back note, by name",
      why: "First stay went well. The recognition test is the next gesture.",
      reason: "Staff-observed; passes discretion."
    },
    draft: {
      subject: "Welcome back to Vienna, plainly",
      body: "Ms. Harding — when you're next in Vienna, the Palais Suite is held in your name. The lobby's carpenter visits on Thursdays if you'd like an introduction. The amenities will not be set out. We'll be ready.",
      tone: "Plain, recognizing",
      channel: "Email",
      privacyVerdict: "PASS_WITH_NOTES",
      privacyNotes: "Recognition framed by name; carpentry mention sourced to lobby observation, not movement."
    },
    roleCards: [
      { role: "Front Desk", know: "Greet by name, full name, on sight.", do: "Mention the suite is held; nothing else.", doNot: "Do not mention competitor brands.", critical: "Citrus oil allergy — no fragrant amenities.", source: "Pre-arrival CRM + prior conversation." },
      { role: "Host", know: "Recognition is the relationship.", do: "Walk her through the lobby once; pause at the carpentry.", doNot: "Do not over-explain the property.", critical: "If she asks ‘do you remember,’ say yes plainly.", source: "Lobby observation." },
      { role: "Concierge", know: "Albertina gallery interest, private contact wanted.", do: "Re-confirm the gallery introduction.", doNot: "Do not push the gift shop.", critical: "All amenities citrus-free.", source: "Concierge log." },
      { role: "Chef / F&B", know: "Allergen — citrus oils; aromatics are sensitive.", do: "Replace garnish on every plate.", doNot: "Do not offer the citrus aperitif.", critical: "Hard allergen.", source: "Allergen record." },
      { role: "Manager", know: "Conversion in progress.", do: "Approve. Voice brief for all front-of-house.", doNot: "Do not surface competitor names in copy.", critical: "If guest references competitor, mirror plainly.", source: "Discretion: PASS_WITH_NOTES." }
    ],
    voice: {
      script: "Isabel Harding returns to Vienna. The Palais Suite is held in her name. Greet her by name on sight — that's the gesture. The lobby carpenter visits Thursday; we can arrange a quiet introduction. Citrus oil allergy — fragrance-free suite. Do not mention competitor brands, even if she does.",
      duration: "0:26"
    },
    email: {
      subject: "Vienna, on Thursday",
      body: "Ms. Harding — should Vienna return to the calendar, the Palais Suite is yours by name. Thursdays bring the lobby carpenter; a brief introduction can be arranged. The suite will be set the way you set it last time.",
      itinerary: ["Day 1 — Arrival, fragrance-free suite", "Day 2 — Albertina private viewing", "Day 3 — Carpenter's hour, lobby"],
      property: "Rosewood Vienna"
    }
  },
  guest_culinary_collector: {
    initials: "PN",
    city: "Singapore",
    archetype: "Culinary Collector",
    bucket: {
      id: "B05",
      label: "Culinary Collector",
      primaryScore: 93,
      secondary: { id: "B06", label: "Art / Architecture Patron", score: 49 }
    },
    stay: {
      property: "Rosewood Mayakoba",
      suite: "Casita 14",
      checkedOut: "4 days ago",
      purpose: "Chef-counter itinerary"
    },
    attributes: {
      income: "High",
      stage: "Young pro",
      party: "Solo",
      motive: "Culture exploration",
      home: "Secondary city",
      pace: "Fast curated"
    },
    signature: {
      label: "Signature signal",
      title: "Chef's-counter seating, every meal. Asks the producer's name.",
      source: "F&B log + sommelier note"
    },
    constraint: {
      label: "Critical — allergen",
      title: "Shellfish allergy. Severe.",
      source: "Pre-arrival CRM · medical record"
    },
    events: [
      { domain: "Pre-arrival", text: "Booked through a culinary travel platform.", sensitivity: "operational", when: "6d" },
      { domain: "Pre-arrival", text: "Allergen — shellfish, severe.", sensitivity: "operational", when: "6d" },
      { domain: "F&B", text: "Chef's counter every dinner. Asked for the fish source.", sensitivity: "personalized", when: "4d" },
      { domain: "Concierge", text: "Asked: “Is there a Tuesday market?”", sensitivity: "personalized", when: "4d" },
      { domain: "Observation", text: "Visited the back-of-house herb garden with a chef.", sensitivity: "personalized", when: "3d" }
    ],
    rejectedInferences: [
      "Income tier inferred from booking platform.",
      "Travel-partner status inferred from solo dining.",
      "Culinary professional status inferred from question style."
    ],
    memories: [
      { text: "Chef's-counter dining, with provenance questions.", source: "F&B log, four nights", confidence: 0.95 },
      { text: "Market and producer interest — Tuesday market, herb garden visit.", source: "Concierge note + observation", confidence: 0.88 }
    ],
    opportunity: {
      property: "Rosewood São Paulo",
      moment: "Market tour + open-hearth dinner",
      why: "São Paulo's open-hearth program runs in October. Mercado Municipal pairs with it.",
      reason: "Memory-grounded; allergen-cleared by chef."
    },
    draft: {
      subject: "An open hearth, after market",
      body: "Priya — when the calendar turns to October, São Paulo opens the hearth program. A morning at Mercado Municipal with one of our chefs, then a counter seat that evening. Shellfish stays off the boards. If you'd like it, we'll write you in.",
      tone: "Warm, specific",
      channel: "Email",
      privacyVerdict: "PASS",
      privacyNotes: "Memory-grounded on guest-shared interest; allergen handled operationally."
    },
    roleCards: [
      { role: "Chef / F&B", know: "Chef's counter every night, source questions.", do: "Pre-brief the chef on her allergen and interest.", doNot: "Do not put shellfish anywhere on the boards.", critical: "Severe shellfish allergy.", source: "F&B log + medical record." },
      { role: "Concierge", know: "Asks about markets and producers.", do: "Confirm the Tuesday market guide.", doNot: "Do not book her into the tasting menu.", critical: "Verify allergen with each venue.", source: "Concierge note." },
      { role: "Host", know: "Solo dinner guest, counter-only.", do: "Reserve counter seat 3, every night.", doNot: "Do not seat her at a four-top.", critical: "Severe allergen — flag every server.", source: "F&B log." },
      { role: "Front Desk", know: "Comfortable solo; minimal contact.", do: "Confirm dinner reservations by note.", doNot: "Do not push transport packages.", critical: "Severe allergen on file.", source: "Prior stay record." },
      { role: "Manager", know: "Culinary memory carries across properties.", do: "Approve. Voice brief for São Paulo F&B.", doNot: "Do not generalize her to ‘a foodie.’", critical: "Allergen is the only hard rule.", source: "Discretion: PASS." }
    ],
    voice: {
      script: "Priya Nair — culinary collector, severe shellfish allergy. Chef's counter every night, asks the producer's name. Pre-brief the chef. São Paulo's hearth program in October is the next gesture. Allergen is the only hard rule.",
      duration: "0:19"
    },
    email: {
      subject: "October in São Paulo — the hearth opens",
      body: "Priya — October opens the hearth program at Rosewood São Paulo. We'd put you at the morning market with our chef Tiago, and the counter that night. Shellfish stays off the boards, fully.",
      itinerary: ["Day 1 — Mercado Municipal, with chef Tiago", "Day 2 — Open-hearth counter, dinner", "Day 3 — Producer drive: a single farm + dairy"],
      property: "Rosewood São Paulo"
    }
  },
  guest_wellness_retreat: {
    initials: "AB",
    city: "Los Angeles",
    archetype: "Wellness Retreat Traveler",
    bucket: {
      id: "B02",
      label: "Wellness Pilgrim",
      primaryScore: 86,
      secondary: { id: "B04", label: "Founder Recovery Traveler", score: 48 }
    },
    stay: {
      property: "Rosewood Mayakoba",
      suite: "Lagoon Studio 9",
      checkedOut: "2 days ago",
      purpose: "Sleep and reset retreat"
    },
    attributes: {
      income: "High",
      stage: "Established",
      party: "Solo",
      motive: "Relaxation",
      home: "Major metro",
      pace: "Slow immersive"
    },
    signature: {
      label: "Signature signal",
      title: "Quiet routine. Hydration before conversation. Spa, early, same practitioner.",
      source: "Spa log + front-desk note"
    },
    constraint: {
      label: "Critical — service rhythm",
      title: "No wellness language that sounds corrective. Keep it restorative.",
      source: "Guest-stated preference · staff verified"
    },
    events: [
      { domain: "Pre-arrival", text: "Requested quietest lagoon-facing room.", sensitivity: "operational", when: "4d" },
      { domain: "Arrival", text: "Asked for water and a direct route to the suite.", sensitivity: "operational", when: "3d" },
      { domain: "Spa", text: "Booked 8 AM bodywork with the same practitioner twice.", sensitivity: "personalized", when: "2d" },
      { domain: "In-room", text: "Lights kept warm and low after 20:00.", sensitivity: "personalized", when: "2d" },
      { domain: "F&B", text: "Simple breakfast tray, patio, no conversation.", sensitivity: "personalized", when: "1d" }
    ],
    rejectedInferences: [
      "Health condition inferred from sleep routine.",
      "Stress level inferred from quiet preference.",
      "Relationship status inferred from solo retreat."
    ],
    memories: [
      { text: "Arrival is best when quiet, hydrated, and direct to the suite.", source: "Front-desk note", confidence: 0.9 },
      { text: "Early spa rhythm with a named practitioner.", source: "Spa log, two repeats", confidence: 0.88 }
    ],
    opportunity: {
      property: "Rosewood Mayakoba",
      moment: "Three quiet mornings, held lightly",
      why: "Avery asked about returning after the high season. The safe gesture is a low-contact morning rhythm, not a wellness claim.",
      reason: "Guest-shared timing; operational routine."
    },
    draft: {
      subject: "A quieter window at Mayakoba",
      body: "Avery — if a quieter window opens, Mayakoba can be set as last time: lagoon-facing, water waiting, and the early spa hour held with Mariana. We'll keep the rest of the day unplanned unless you ask.",
      tone: "Restorative, plain",
      channel: "Email",
      privacyVerdict: "PASS",
      privacyNotes: "Avoids health or stress inference. Uses guest-requested service rhythm only."
    },
    roleCards: [
      { role: "Front Desk", know: "Direct route, water first, no tour.", do: "Pre-key and walk the shortest quiet path.", doNot: "Do not narrate wellness benefits.", critical: "Keep arrival under five minutes.", source: "Front-desk note." },
      { role: "Spa", know: "8 AM with Mariana, repeated twice.", do: "Hold the first hour quietly.", doNot: "Do not offer add-ons at checkout.", critical: "Confirm pressure preference in room, not lobby.", source: "Spa log." },
      { role: "Chef / F&B", know: "Simple breakfast tray, patio.", do: "Stage water and fruit before the knock.", doNot: "Do not turn breakfast into a tasting.", critical: "Allergens — none on file. Confirm normally.", source: "F&B record." },
      { role: "Host", know: "Quiet public-space pace.", do: "Offer help only when asked.", doNot: "Do not fill silence.", critical: "No corrective wellness language.", source: "Guest-stated preference." },
      { role: "Manager", know: "Low-contact routine is the gesture.", do: "Clear. Keep the note short.", doNot: "Do not infer stress, health, or recovery.", critical: "If guest asks for programming, route through spa.", source: "Discretion: PASS." }
    ],
    voice: {
      script: "Avery Brooks returns for a quiet Mayakoba rhythm. Water first, direct route, early spa with Mariana, simple breakfast. Keep the language restorative, never corrective. No health or stress inference.",
      duration: "0:18"
    },
    email: {
      subject: "A quieter window at Mayakoba",
      body: "Avery — if a quieter window opens, Mayakoba can be set as last time: lagoon-facing, water waiting, and the early spa hour held with Mariana. We'll keep the rest of the day unplanned unless you ask.",
      itinerary: ["Day 1 — Direct arrival, water waiting", "Day 2 — 8 AM bodywork, patio breakfast", "Day 3 — Open day, no programming unless requested"],
      property: "Rosewood Mayakoba"
    }
  },
  guest_art_architecture: {
    initials: "NL",
    city: "Paris",
    archetype: "Art / Architecture Patron",
    bucket: {
      id: "B06",
      label: "Art / Architecture Patron",
      primaryScore: 89,
      secondary: { id: "B08", label: "Competitive Luxury Convert", score: 46 }
    },
    stay: {
      property: "Rosewood Vienna",
      suite: "Palais Suite 18",
      checkedOut: "6 days ago",
      purpose: "Private gallery weekend"
    },
    attributes: {
      income: "Ultra",
      stage: "Established",
      party: "Solo",
      motive: "Culture exploration",
      home: "Major metro",
      pace: "Fast curated"
    },
    signature: {
      label: "Signature signal",
      title: "Architecture and craft interest — lobby carpentry, Albertina contact, private hours.",
      source: "Concierge note + lobby observation"
    },
    constraint: {
      label: "Critical — discretion",
      title: "Do not name galleries publicly. Private viewing details stay with concierge.",
      source: "Guest-stated preference · staff verified"
    },
    events: [
      { domain: "Pre-arrival", text: "Asked for galleries with private morning access.", sensitivity: "operational", when: "9d" },
      { domain: "Arrival", text: "Paused at the lobby carpentry; asked about the maker.", sensitivity: "personalized", when: "8d" },
      { domain: "Concierge", text: "Requested a private gallery contact for Albertina.", sensitivity: "personalized", when: "7d" },
      { domain: "Observation", text: "Returned to the same craft detail before checkout.", sensitivity: "personalized", when: "6d" },
      { domain: "Communications", text: "Asked that viewing names stay off printed run sheets.", sensitivity: "operational", when: "6d" }
    ],
    rejectedInferences: [
      "Collection value inferred from gallery access.",
      "Financial status inferred from private viewing pattern.",
      "Political or donor affiliation inferred from institutions."
    ],
    memories: [
      { text: "Architecture and craft interest — the maker matters.", source: "Lobby observation", confidence: 0.87 },
      { text: "Private gallery access is welcome; public naming is not.", source: "Concierge note", confidence: 0.92 }
    ],
    opportunity: {
      property: "Hotel de Crillon, A Rosewood Hotel",
      moment: "A private hour before the city opens",
      why: "Paris brings a quiet architecture thread forward without repeating Vienna too loudly.",
      reason: "Guest-shared cultural interest; discretion constraint attached."
    },
    draft: {
      subject: "A quiet hour in Paris",
      body: "Nadia — should Paris come into view, we can hold a quiet morning around the Crillon and arrange one private hour with the maker's story in mind. The viewing names stay with concierge, as before.",
      tone: "Quiet, precise",
      channel: "Email",
      privacyVerdict: "PASS_WITH_NOTES",
      privacyNotes: "Cultural interest is guest-shared. Private gallery names are intentionally withheld."
    },
    roleCards: [
      { role: "Concierge", know: "Architecture and maker stories matter.", do: "Offer one private morning hour, not a crowded itinerary.", doNot: "Do not print gallery names on public sheets.", critical: "Private viewing details stay with concierge.", source: "Guest-stated preference." },
      { role: "Host", know: "Craft detail prompted repeat questions.", do: "Introduce the building story if asked.", doNot: "Do not lecture.", critical: "Keep gallery details out of public conversation.", source: "Lobby observation." },
      { role: "Front Desk", know: "Privacy around itinerary names.", do: "Use sealed notes only.", doNot: "Do not announce viewing plans at the desk.", critical: "No public run-sheet names.", source: "Concierge note." },
      { role: "Chef / F&B", know: "Prefers short mornings, not long lunches.", do: "Hold a quiet breakfast window.", doNot: "Do not push tasting menus before a viewing.", critical: "Allergens — none on file. Confirm normally.", source: "Prior stay record." },
      { role: "Manager", know: "Cultural personalization with a privacy edge.", do: "Clear with notes.", doNot: "Do not surface donor, collector, or financial inference.", critical: "If any gallery asks for guest identity, escalate.", source: "Discretion: PASS_WITH_NOTES." }
    ],
    voice: {
      script: "Nadia Laurent is an art and architecture guest. One private morning hour is enough. Maker stories matter; gallery names stay with concierge. No public run sheets, no collector inference, no donor language.",
      duration: "0:19"
    },
    email: {
      subject: "A quiet hour in Paris",
      body: "Nadia — should Paris come into view, we can hold a quiet morning around the Crillon and arrange one private hour with the maker's story in mind. The viewing names stay with concierge, as before.",
      itinerary: ["Day 1 — Crillon arrival, sealed note", "Day 2 — Private morning hour, maker's story", "Day 3 — Quiet breakfast, open afternoon"],
      property: "Hotel de Crillon, A Rosewood Hotel"
    }
  }
};
