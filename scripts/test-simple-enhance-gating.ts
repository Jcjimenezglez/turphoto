/**
 * Regression: trunk / interior / low-quality uploads must not use simple enhance
 * (no QA retry). Mirrors jalabi.m trunk geometry loss + dashboard mis-swaps.
 */
import assert from "node:assert/strict";
import {
  deriveEditStrategy,
  deriveEnhanceFrameKind,
  deriveInputQualityAssessment,
  normalizePhotoAnalysis,
  type PhotoAnalysis,
} from "../lib/photo-analysis";

function eligibleForSimpleEnhance(analysis: PhotoAnalysis | null, inputMeta?: { width?: number; height?: number }) {
  if (!analysis) return false;
  const strategy = deriveEditStrategy(analysis);
  const frameKind = deriveEnhanceFrameKind(analysis);
  const inputQuality = deriveInputQualityAssessment(analysis, inputMeta);
  const lowInputQuality = !inputQuality.isStrong || inputQuality.score < 72;
  if (strategy !== "EXTERIOR_ENV_SWAP" || frameKind !== "exterior_listing") return false;
  if (
    analysis.photoType === "trunk" ||
    analysis.photoType === "dashboard" ||
    analysis.photoType === "interior" ||
    analysis.photoType === "seats"
  ) {
    return false;
  }
  if (lowInputQuality) return false;
  if (analysis.cropState === "partial_cutoff" || analysis.cropState === "occluded") return false;
  return true;
}

const trunk = normalizePhotoAnalysis({
  photoType: "trunk",
  shotType: "trunk",
  cropState: "partial_cutoff",
  viewAngle: "interior",
  editStrategy: "TRUNK_OPENING",
  make: "Jeep",
  model: "cherokee",
  color: "white",
  issues: [],
  riskFlags: [],
  customFeatures: [],
  identityConfidence: 0.5,
  editabilityScore: 0.7,
  sceneAndEditability: {
    photoType: "trunk",
    shotType: "trunk",
    cropState: "partial_cutoff",
    sceneDomain: "trunk",
    glassExposure: "large",
    framingClass: "unknown",
    issues: [],
    riskFlags: [],
    editabilityScore: 0.7,
  },
});

const dashboard = normalizePhotoAnalysis({
  photoType: "dashboard",
  shotType: "exterior_detail",
  cropState: "partial_cutoff",
  viewAngle: "interior",
  editStrategy: "INTERIOR_CONSTRAINED_AMBIENT",
  make: "Jeep",
  model: "cherokee",
  color: "white",
  issues: ["reclassified_interior_from_exterior_vision"],
  riskFlags: ["interior_composition_fragile"],
  customFeatures: [],
  identityConfidence: 0.5,
  editabilityScore: 0.7,
  sceneAndEditability: {
    photoType: "dashboard",
    shotType: "exterior_detail",
    cropState: "partial_cutoff",
    sceneDomain: "interior_macro",
    glassExposure: "large",
    framingClass: "unknown",
    issues: ["reclassified_interior_from_exterior_vision"],
    riskFlags: ["interior_composition_fragile"],
    editabilityScore: 0.7,
  },
});

const exteriorHero = normalizePhotoAnalysis({
  photoType: "exterior",
  shotType: "front_3_4",
  cropState: "full_vehicle",
  viewAngle: "front_three_quarter",
  make: "Jeep",
  model: "cherokee",
  color: "white",
  issues: [],
  riskFlags: [],
  customFeatures: [],
  identityConfidence: 0.9,
  editabilityScore: 0.9,
  sceneAndEditability: {
    photoType: "exterior",
    shotType: "front_3_4",
    cropState: "full_vehicle",
    sceneDomain: "exterior",
    glassExposure: "none",
    framingClass: "exterior_hero",
    issues: [],
    riskFlags: [],
    editabilityScore: 0.9,
  },
});

assert.equal(eligibleForSimpleEnhance(trunk, { width: 1200, height: 1600 }), false);
assert.equal(eligibleForSimpleEnhance(dashboard, { width: 1200, height: 1600 }), false);

const weakExterior = normalizePhotoAnalysis({
  ...exteriorHero,
  cropState: "partial_cutoff",
  sceneAndEditability: {
    ...exteriorHero.sceneAndEditability!,
    cropState: "partial_cutoff",
  },
});
assert.equal(eligibleForSimpleEnhance(weakExterior, { width: 4000, height: 3000 }), false);

console.log("test-simple-enhance-gating: ok");
