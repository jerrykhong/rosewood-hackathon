import type {
  BucketId,
  BucketScore,
  HomeBase,
  IncomeTier,
  LifeStage,
  LivingProfileAttributes,
  Property,
  RecommendedProperty,
  TravelParty,
  TripMotivation,
  TripPace
} from "@/lib/shared/types";
import { nowIso } from "@/lib/server/time";

export const BUCKET_LABELS: Record<BucketId, string> = {
  B01: "Young Power Couple",
  B02: "Wellness Pilgrim",
  B03: "Family Legacy Traveler",
  B04: "Founder Recovery Traveler",
  B05: "Culinary Collector",
  B06: "Art/Architecture Patron",
  B07: "Assistant-Managed UHNW Traveler",
  B08: "Competitive Luxury Convert",
  B09: "Elder Affluent Ritualist",
  B10: "Next-Gen Inheritor"
};

const BUCKET_PROPERTIES: Record<BucketId, string[]> = {
  B01: ["property_london", "property_mayakoba", "property_paris"],
  B02: ["property_mayakoba", "property_kona", "property_london"],
  B03: ["property_mayakoba", "property_london", "property_paris"],
  B04: ["property_london", "property_hong_kong", "property_paris"],
  B05: ["property_london", "property_paris", "property_hong_kong"],
  B06: ["property_paris", "property_london", "property_hong_kong"],
  B07: ["property_london", "property_paris", "property_hong_kong"],
  B08: ["property_london", "property_hong_kong", "property_mayakoba"],
  B09: ["property_paris", "property_london", "property_mayakoba"],
  B10: ["property_london", "property_paris", "property_mayakoba", "property_hong_kong"]
};

export function classifyBucket(attributes: LivingProfileAttributes): BucketScore[] {
  const scores = (Object.keys(BUCKET_LABELS) as BucketId[]).map((bucketId) => ({
    bucketId,
    label: BUCKET_LABELS[bucketId],
    score: scoreBucket(bucketId, attributes)
  }));

  return scores.sort((left, right) => right.score - left.score).slice(0, 2);
}

export function rankRecommendedProperties(input: {
  guestId: string;
  sourceStayId: string;
  bucketId: BucketId;
  justStayedPropertyId: string;
  properties: Property[];
}): RecommendedProperty[] {
  const availableIds = new Set(input.properties.map((property) => property.id));
  return (BUCKET_PROPERTIES[input.bucketId] ?? [])
    .filter((propertyId) => propertyId !== input.justStayedPropertyId && availableIds.has(propertyId))
    .slice(0, 2)
    .map((propertyId, index) => ({
      id: `recommendation_${input.guestId}_${propertyId}`,
      guestId: input.guestId,
      sourceStayId: input.sourceStayId,
      bucketId: input.bucketId,
      propertyId,
      rank: index + 1,
      reason: recommendationReason(input.bucketId, propertyId),
      frequencySignal: 0.91 - index * 0.07,
      createdAt: nowIso()
    }));
}

function scoreBucket(bucketId: BucketId, attributes: LivingProfileAttributes): number {
  let score = 0;
  score += hardFilterScore(bucketId, attributes.incomeTier, attributes.travelParty);
  score += motivationScore(bucketId, attributes.tripMotivation);
  score += tiebreakScore(bucketId, attributes.lifeStage, attributes.homeBase, attributes.tripPace);
  return Number(score.toFixed(2));
}

function hardFilterScore(bucketId: BucketId, incomeTier: IncomeTier, travelParty: TravelParty): number {
  const prefersUltra = ["B07", "B09", "B10"].includes(bucketId);
  const partyMatch =
    (bucketId === "B01" && travelParty === "couple") ||
    (bucketId === "B03" && travelParty === "family") ||
    (bucketId === "B07" && ["solo", "family"].includes(travelParty)) ||
    (bucketId === "B10" && ["solo", "couple"].includes(travelParty));

  return (prefersUltra === (incomeTier === "ultra") ? 24 : 10) + (partyMatch ? 28 : 8);
}

function motivationScore(bucketId: BucketId, motivation: TripMotivation): number {
  const matches: Record<TripMotivation, BucketId[]> = {
    relaxation_wellness: ["B02", "B04", "B09"],
    culture_exploration: ["B05", "B06", "B10"],
    status_scene: ["B01", "B08", "B10"],
    adventure_nature: ["B02", "B03", "B10"]
  };
  return matches[motivation].includes(bucketId) ? 34 : 8;
}

function tiebreakScore(bucketId: BucketId, lifeStage: LifeStage, homeBase: HomeBase, tripPace: TripPace): number {
  let score = 0;
  if (bucketId === "B10" && lifeStage === "young_professional") score += 8;
  if (bucketId === "B09" && lifeStage === "elder_affluent") score += 8;
  if (bucketId === "B04" && lifeStage === "established") score += 6;
  if (bucketId === "B10" && homeBase === "international_nonwestern") score += 7;
  if (bucketId === "B01" && homeBase === "major_metro") score += 5;
  if (["B05", "B06", "B10"].includes(bucketId) && tripPace === "fast_curated") score += 6;
  if (["B02", "B09"].includes(bucketId) && tripPace === "slow_immersive") score += 6;
  return score;
}

function recommendationReason(bucketId: BucketId, propertyId: string): string {
  if (bucketId === "B10" && propertyId === "property_london") {
    return "Repeat guests in B10 often move from atmosphere-led Asian city stays to London cultural/bar programming.";
  }
  if (propertyId === "property_paris") {
    return "Strong design, art, and cultural access signal for this bucket.";
  }
  if (propertyId === "property_mayakoba") {
    return "A slower Rosewood resort counterpoint frequently selected after urban stays.";
  }
  return "High repeat-guest frequency for the assigned bucket.";
}
