import { isExteriorDetailShotType, type PhotoAnalysis } from "@/lib/photo-analysis";

export type SessionReferenceSlot =
  | "front_3_4"
  | "rear_3_4"
  | "front"
  | "driverside"
  | "rear"
  | "passengerside"
  | "fromfrontdoor"
  | "frontseats"
  | "dashboardbackseat"
  | "dashboardcloseup"
  | "backseats"
  | "trunk"
  | "detail_exterior"
  | "other_exterior"
  | "other_interior";

export type SessionIdentityReference = {
  photoUrl: string;
  referenceUrl: string;
  shotId: string | null;
  slot: SessionReferenceSlot;
  label: string;
  source: "enhanced" | "original";
};

export type SessionReferenceContext = {
  currentPhotoUrl: string | null;
  currentShotId: string | null;
  selectedReferences: SessionIdentityReference[];
};

type SessionPhotoLike = {
  url: string;
  enhanced?: string | null;
  shotId?: string | null;
  analysis?: PhotoAnalysis | null;
  betterThanInput?: boolean | null;
  error?: string | null;
};

function normalizeShotKey(value: string | null | undefined) {
  const normalized = value?.trim().toLowerCase();
  if (!normalized) return null;
  return normalized.replace(/[\s-]+/g, "_");
}

function inferSlotFromAnalysis(analysis?: PhotoAnalysis | null): SessionReferenceSlot | null {
  if (!analysis) return null;
  if (isExteriorDetailShotType(analysis.shotType)) return "detail_exterior";
  switch (analysis.shotType) {
    case "front_3_4":
      return "front_3_4";
    case "rear_3_4":
      return "rear_3_4";
    case "front":
      return "front";
    case "rear":
      return "rear";
    case "driver_side":
      return "driverside";
    case "passenger_side":
      return "passengerside";
    case "view_from_front_door":
      return "fromfrontdoor";
    case "front_seats":
      return "frontseats";
    case "dashboard_mid_backseat":
      return "dashboardbackseat";
    case "dashboard_closeup":
      return "dashboardcloseup";
    case "back_seats_from_front_side":
      return "backseats";
    case "trunk":
      return "trunk";
    default:
      break;
  }

  if (analysis.photoType === "exterior") return "other_exterior";
  if (analysis.photoType === "interior" || analysis.photoType === "dashboard" || analysis.photoType === "seats") {
    return "other_interior";
  }
  if (analysis.photoType === "trunk") return "trunk";
  return null;
}

const EXTERIOR_REFERENCE_SLOTS = new Set<SessionReferenceSlot>([
  "front_3_4",
  "rear_3_4",
  "front",
  "driverside",
  "rear",
  "passengerside",
  "detail_exterior",
  "other_exterior",
]);

const INTERIOR_REFERENCE_SLOTS = new Set<SessionReferenceSlot>([
  "fromfrontdoor",
  "frontseats",
  "dashboardbackseat",
  "dashboardcloseup",
  "backseats",
  "other_interior",
]);

function isInteriorPhotoType(photoType: PhotoAnalysis["photoType"] | undefined) {
  return photoType === "dashboard" || photoType === "interior" || photoType === "seats";
}

function referenceDomain(
  analysis: PhotoAnalysis | null | undefined,
  slot: SessionReferenceSlot | null
): "exterior" | "interior" | "trunk" | "unknown" {
  if (analysis?.photoType === "exterior") return "exterior";
  if (isInteriorPhotoType(analysis?.photoType)) return "interior";
  if (analysis?.photoType === "trunk" || slot === "trunk") return "trunk";
  if (slot && EXTERIOR_REFERENCE_SLOTS.has(slot)) return "exterior";
  if (slot && INTERIOR_REFERENCE_SLOTS.has(slot)) return "interior";
  return "unknown";
}

function referenceDomainsCompatible(
  currentAnalysis: PhotoAnalysis | null | undefined,
  currentSlot: SessionReferenceSlot | null,
  candidateAnalysis: PhotoAnalysis | null | undefined,
  candidateSlot: SessionReferenceSlot | null
) {
  const current = referenceDomain(currentAnalysis, currentSlot);
  const candidate = referenceDomain(candidateAnalysis, candidateSlot);
  if (current === "unknown" || candidate === "unknown") return false;
  if (current === candidate) return true;
  // A trunk opening can borrow the rear exterior. An exterior must not borrow a cabin.
  return current === "trunk" && candidate === "exterior";
}

/**
 * Upload order assigns Turo interior filenames (photo 7+ → fromfrontdoor, seats, …)
 * before vision runs. Those ids must never pull cabin references onto an exterior frame.
 */
function slotAllowedForAnalysis(slot: SessionReferenceSlot | null, analysis?: PhotoAnalysis | null) {
  if (!slot || !analysis) return slot;
  if (analysis.photoType === "exterior") {
    return EXTERIOR_REFERENCE_SLOTS.has(slot) ? slot : "other_exterior";
  }
  if (isInteriorPhotoType(analysis.photoType)) {
    return INTERIOR_REFERENCE_SLOTS.has(slot) ? slot : "other_interior";
  }
  if (analysis.photoType === "trunk") {
    return slot === "trunk" || EXTERIOR_REFERENCE_SLOTS.has(slot) ? slot : "trunk";
  }
  return slot;
}

function shouldPreferAnalysisSlotOverShotId(analysis?: PhotoAnalysis | null) {
  if (!analysis) return false;
  if (isInteriorPhotoType(analysis.photoType)) return true;
  if (analysis.photoType === "trunk") return true;
  if (analysis.photoType !== "exterior") return false;
  if (isExteriorDetailShotType(analysis.shotType)) return true;
  return (
    analysis.cropState === "tight_crop" ||
    analysis.cropState === "partial_cutoff" ||
    analysis.cropState === "occluded" ||
    analysis.shotType === "unknown"
  );
}

function slotFromShotKey(shotKey: string | null): SessionReferenceSlot | null {
  switch (shotKey) {
    case "front_3_4":
    case "rear_3_4":
    case "front":
    case "driverside":
    case "rear":
    case "passengerside":
    case "fromfrontdoor":
    case "frontseats":
    case "dashboardbackseat":
    case "dashboardcloseup":
    case "backseats":
    case "trunk":
      return shotKey;
    default:
      return null;
  }
}

function isConcreteReferenceSlot(slot: SessionReferenceSlot | null) {
  return Boolean(slot) && slot !== "other_exterior" && slot !== "other_interior";
}

export function getSessionReferenceSlot(input: {
  shotId?: string | null;
  analysis?: PhotoAnalysis | null;
}): SessionReferenceSlot | null {
  const fromAnalysis = inferSlotFromAnalysis(input.analysis);
  // A named angle from vision wins over the upload-order Turo id.
  // Otherwise photo 7+ (fromfrontdoor, seats, …) overwrote a real rear/side frame.
  if (
    isConcreteReferenceSlot(fromAnalysis) &&
    (shouldPreferAnalysisSlotOverShotId(input.analysis) ||
      slotFromShotKey(normalizeShotKey(input.shotId)) !== fromAnalysis)
  ) {
    return slotAllowedForAnalysis(fromAnalysis, input.analysis);
  }

  const shotSlot = slotFromShotKey(normalizeShotKey(input.shotId));
  return slotAllowedForAnalysis(shotSlot ?? fromAnalysis, input.analysis);
}

function getPreferredSlotsForTarget(slot: SessionReferenceSlot | null): SessionReferenceSlot[] {
  switch (slot) {
    case "driverside":
    case "passengerside":
      return [slot, "front_3_4", "front", "rear_3_4"];
    case "front":
      return ["front", "front_3_4", "driverside", "passengerside"];
    case "rear":
      return ["rear", "rear_3_4", "driverside", "passengerside"];
    case "front_3_4":
      return ["front_3_4", "front", "driverside", "passengerside"];
    case "rear_3_4":
      return ["rear_3_4", "rear", "driverside", "passengerside"];
    case "fromfrontdoor":
      return ["fromfrontdoor", "frontseats", "dashboardbackseat"];
    case "frontseats":
      return ["frontseats", "dashboardbackseat", "fromfrontdoor"];
    case "dashboardbackseat":
      return ["dashboardbackseat", "frontseats", "dashboardcloseup"];
    case "dashboardcloseup":
      return ["dashboardcloseup", "dashboardbackseat", "frontseats"];
    case "backseats":
      return ["backseats", "dashboardbackseat", "frontseats"];
    case "trunk":
      return ["trunk", "rear_3_4", "rear"];
    case "detail_exterior":
      return [];
    case "other_exterior":
      return ["front_3_4", "front", "driverside", "passengerside", "rear_3_4"];
    case "other_interior":
      return ["fromfrontdoor", "frontseats", "dashboardbackseat", "dashboardcloseup", "backseats"];
    default:
      return ["front_3_4", "front", "driverside"];
  }
}

function getReferenceLabel(slot: SessionReferenceSlot) {
  switch (slot) {
    case "front_3_4":
      return "Front 3/4 angle";
    case "rear_3_4":
      return "Rear 3/4 angle";
    case "front":
      return "Front";
    case "driverside":
      return "Driver's side";
    case "rear":
      return "Rear";
    case "passengerside":
      return "Passenger's side";
    case "fromfrontdoor":
      return "View from front door";
    case "frontseats":
      return "Front seats";
    case "dashboardbackseat":
      return "Dashboard from mid-backseat";
    case "dashboardcloseup":
      return "Dashboard close-up";
    case "backseats":
      return "Back seats from front side";
    case "trunk":
      return "Trunk";
    case "detail_exterior":
      return "Exterior detail reference";
    case "other_exterior":
      return "Exterior reference";
    case "other_interior":
      return "Interior reference";
  }
}

function chooseReferenceUrl(photo: SessionPhotoLike) {
  if (photo.enhanced && !photo.error && photo.betterThanInput !== false) {
    return { url: photo.enhanced, source: "enhanced" as const };
  }
  return { url: photo.url, source: "original" as const };
}

function getReferenceCompatibilityScore(options: {
  currentSlot: SessionReferenceSlot | null;
  currentAnalysis?: PhotoAnalysis | null;
  candidate: SessionPhotoLike;
  candidateSlot: SessionReferenceSlot;
  preferredSlots: SessionReferenceSlot[];
}) {
  const preferredIndex = options.preferredSlots.indexOf(options.candidateSlot);
  let score = preferredIndex === -1 ? -10 : 40 - preferredIndex * 8;

  if (options.candidate.enhanced && !options.candidate.error && options.candidate.betterThanInput !== false) {
    score += 6;
  }

  const currentAnalysis = options.currentAnalysis;
  const candidateAnalysis = options.candidate.analysis;
  if (!currentAnalysis || !candidateAnalysis) return score;

  if (candidateAnalysis.photoType === currentAnalysis.photoType) score += 10;
  if (candidateAnalysis.viewAngle === currentAnalysis.viewAngle) score += 10;
  if (candidateAnalysis.shotType === currentAnalysis.shotType) score += 14;
  if (candidateAnalysis.facingDirection === currentAnalysis.facingDirection) score += 4;
  if (candidateAnalysis.cropState === currentAnalysis.cropState) score += 4;

  if (
    currentAnalysis.photoType === "exterior" &&
    candidateAnalysis.photoType === "exterior" &&
    (currentAnalysis.viewAngle === "side" || currentAnalysis.shotType === "driver_side" || currentAnalysis.shotType === "passenger_side")
  ) {
    if (candidateAnalysis.viewAngle === "front_three_quarter" || candidateAnalysis.shotType === "front_3_4") score += 9;
    if (candidateAnalysis.viewAngle === "front" || candidateAnalysis.shotType === "front") score += 7;
  }

  if (
    currentAnalysis.photoType !== candidateAnalysis.photoType &&
    options.currentSlot !== "trunk" &&
    options.candidateSlot !== "trunk"
  ) {
    score -= 12;
  }

  return score;
}

export function buildSessionReferenceContext(options: {
  currentPhotoUrl: string;
  currentShotId?: string | null;
  currentAnalysis?: PhotoAnalysis | null;
  photos: SessionPhotoLike[];
  limit?: number;
}): SessionReferenceContext | null {
  const currentSlot = getSessionReferenceSlot({
    shotId: options.currentShotId,
    analysis: options.currentAnalysis,
  });
  if (currentSlot === "detail_exterior") return null;
  const preferredSlots = getPreferredSlotsForTarget(currentSlot);
  const candidates = options.photos
    .filter((photo) => photo.url !== options.currentPhotoUrl)
    .map((photo) => {
      const slot = getSessionReferenceSlot({ shotId: photo.shotId, analysis: photo.analysis });
      if (!slot) return null;
      if (
        !referenceDomainsCompatible(options.currentAnalysis, currentSlot, photo.analysis, slot)
      ) {
        return null;
      }
      const selected = chooseReferenceUrl(photo);
      return {
        compatibilityScore: getReferenceCompatibilityScore({
          currentSlot,
          currentAnalysis: options.currentAnalysis,
          candidate: photo,
          candidateSlot: slot,
          preferredSlots,
        }),
        photoUrl: photo.url,
        referenceUrl: selected.url,
        shotId: photo.shotId ?? null,
        slot,
        label: getReferenceLabel(slot),
        source: selected.source,
      };
    })
    .filter(
      (value): value is SessionIdentityReference & { compatibilityScore: number } => Boolean(value)
    )
    .sort((a, b) => {
      if (b.compatibilityScore !== a.compatibilityScore) {
        return b.compatibilityScore - a.compatibilityScore;
      }
      const aIndex = preferredSlots.indexOf(a.slot);
      const bIndex = preferredSlots.indexOf(b.slot);
      const aRank = aIndex === -1 ? 999 : aIndex;
      const bRank = bIndex === -1 ? 999 : bIndex;
      return aRank - bRank;
    });

  const selectedReferences: SessionIdentityReference[] = [];
  const seenSlots = new Set<SessionReferenceSlot>();
  const seenUrls = new Set<string>();
  for (const candidate of candidates) {
    if (seenSlots.has(candidate.slot)) continue;
    if (seenUrls.has(candidate.referenceUrl)) continue;
    seenSlots.add(candidate.slot);
    seenUrls.add(candidate.referenceUrl);
    selectedReferences.push({
      photoUrl: candidate.photoUrl,
      referenceUrl: candidate.referenceUrl,
      shotId: candidate.shotId,
      slot: candidate.slot,
      label: candidate.label,
      source: candidate.source,
    });
    if (selectedReferences.length >= (options.limit ?? 3)) break;
  }

  return selectedReferences.length
    ? {
        currentPhotoUrl: options.currentPhotoUrl,
        currentShotId: options.currentShotId ?? null,
        selectedReferences,
      }
    : null;
}

export function normalizeSessionReferenceContext(value: unknown): SessionReferenceContext | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const selectedReferences = Array.isArray(record.selectedReferences)
    ? record.selectedReferences
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const entry = item as Record<string, unknown>;
          const slot = normalizeShotKey(String(entry.slot ?? ""));
          if (!slot) return null;
          const referenceUrl = typeof entry.referenceUrl === "string" ? entry.referenceUrl : null;
          const photoUrl = typeof entry.photoUrl === "string" ? entry.photoUrl : null;
          if (!referenceUrl || !photoUrl) return null;
          return {
            photoUrl,
            referenceUrl,
            shotId: typeof entry.shotId === "string" ? entry.shotId : null,
            slot: slot as SessionReferenceSlot,
            label: typeof entry.label === "string" ? entry.label : getReferenceLabel(slot as SessionReferenceSlot),
            source: entry.source === "enhanced" ? "enhanced" : "original",
          } satisfies SessionIdentityReference;
        })
        .filter((item): item is SessionIdentityReference => Boolean(item))
    : [];

  return selectedReferences.length
    ? {
        currentPhotoUrl: typeof record.currentPhotoUrl === "string" ? record.currentPhotoUrl : null,
        currentShotId: typeof record.currentShotId === "string" ? record.currentShotId : null,
        selectedReferences,
      }
    : null;
}

export function getSessionReferenceContextFromSceneAnchor(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  return normalizeSessionReferenceContext(
    record.sessionReferenceContext ?? record.session_reference_context
  );
}
