/**
 * Emergency Water Extraction Planner
 * Formulas based on US liquid volume conversions (1 cu ft = 7.48052 gal, 8.3454 lb/gal)
 * and IICRC S500-style baseline structural drying ratios (1 air mover per ~50-60 sq ft
 * of wet floor area; dehumidifier AHAM sizing by room volume and water class).
 * Estimates only — not a substitute for an on-site professional inspection.
 */

const GALLONS_PER_CU_FT = 7.48052;
const LBS_PER_GALLON = 8.3454;
const LITERS_PER_GALLON = 3.78541;

const SURFACE_PROFILES = Object.freeze({
  concrete: { retentionGalPerSqFt: 0.03, extractionFactor: 1.0, dryingDaysBase: 2, label: "Concrete slab" },
  tile: { retentionGalPerSqFt: 0.02, extractionFactor: 0.95, dryingDaysBase: 2, label: "Tile / vinyl" },
  hardwood: { retentionGalPerSqFt: 0.12, extractionFactor: 1.25, dryingDaysBase: 4, label: "Hardwood flooring" },
  carpet: { retentionGalPerSqFt: 0.35, extractionFactor: 1.45, dryingDaysBase: 3, label: "Carpet + pad" }
});

const CATEGORY_NOTES = Object.freeze({
  1: "Category 1 (Clean water): Standard extraction and structural drying.",
  2: "Category 2 (Gray water): PPE, antimicrobial treatment, and carpet pad removal typically required.",
  3: "Category 3 (Black/sewage water): Full PPE, containment, and removal of saturated porous materials required."
});

const DISCLAIMER = "Informational estimate only based on standard volume conversions and IICRC S500-style rules of thumb. Not a substitute for an on-site professional inspection.";

function assertFinitePositive(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number.`);
  }
}

function assertFiniteNonNegative(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number.`);
  }
}

function selectPumpTier(totalGallons, overrideGpm) {
  if (overrideGpm !== undefined) {
    assertFinitePositive(overrideGpm, "pumpGpm");
    return { pumpTier: `Custom pump (${overrideGpm} GPM)`, effectiveGpm: overrideGpm };
  }
  if (totalGallons <= 50) {
    return { pumpTier: "Commercial wet-dry vac (6 GPM effective)", effectiveGpm: 6 };
  }
  if (totalGallons <= 400) {
    return { pumpTier: "Portable extractor / utility submersible pump (15 GPM effective)", effectiveGpm: 15 };
  }
  if (totalGallons <= 1500) {
    return { pumpTier: "Heavy-duty submersible trash/sump pump (35 GPM effective)", effectiveGpm: 35 };
  }
  return { pumpTier: "Truck-mounted extraction unit + high-capacity pump (60 GPM effective)", effectiveGpm: 60 };
}

function planWaterExtraction(input) {
  if (!input || typeof input !== "object") {
    throw new TypeError("input must be an object.");
  }
  const {
    lengthFt,
    widthFt,
    depthInches,
    surface = "carpet",
    category = 1,
    ceilingHeightFt = 8,
    pumpGpm
  } = input;

  assertFinitePositive(lengthFt, "lengthFt");
  assertFinitePositive(widthFt, "widthFt");
  assertFiniteNonNegative(depthInches, "depthInches");
  assertFinitePositive(ceilingHeightFt, "ceilingHeightFt");
  if (depthInches > 120) {
    throw new RangeError("depthInches exceeds realistic residential maximum (120 in).");
  }

  const profile = SURFACE_PROFILES[surface];
  if (!profile) {
    throw new RangeError(`Unsupported surface "${surface}". Use: ${Object.keys(SURFACE_PROFILES).join(", ")}.`);
  }
  if (![1, 2, 3].includes(category)) {
    throw new RangeError("category must be 1 (clean), 2 (gray), or 3 (black).");
  }

  const areaSqFt = Number((lengthFt * widthFt).toFixed(2));
  const roomVolumeCuFt = Number((areaSqFt * ceilingHeightFt).toFixed(1));
  const standingWaterGallons = Number((areaSqFt * (depthInches / 12) * GALLONS_PER_CU_FT).toFixed(1));
  const surfaceRetentionGallons = Number((areaSqFt * profile.retentionGalPerSqFt).toFixed(1));
  const totalExtractableGallons = Number((standingWaterGallons + surfaceRetentionGallons).toFixed(1));
  const totalExtractableLiters = Number((totalExtractableGallons * LITERS_PER_GALLON).toFixed(1));
  const waterWeightLbs = Number((totalExtractableGallons * LBS_PER_GALLON).toFixed(1));

  const { pumpTier, effectiveGpm } = selectPumpTier(totalExtractableGallons, pumpGpm);
  const setupHours = 0.35;
  const rawPumpHours = (totalExtractableGallons / (effectiveGpm * 60)) * profile.extractionFactor;
  const estimatedExtractionHours = Number(Math.max(0.5, setupHours + rawPumpHours).toFixed(2));

  // IICRC-style baseline: 1 air mover per ~55 sq ft of wet area (min 2 for active drying)
  const airMovers = Math.max(2, Math.ceil(areaSqFt / 55));
  // Dehumidifier sizing: room volume / divisor by surface porosity & water depth
  const classDivisor = depthInches >= 2 || surface === "hardwood" ? 40 : surface === "carpet" ? 50 : 60;
  const dehumidifierPintsPerDay = Math.max(55, Math.ceil((roomVolumeCuFt / classDivisor) / 5) * 5);
  const dehumidifierUnits = Math.max(1, Math.ceil(dehumidifierPintsPerDay / 85));

  // Electrical estimate: ~2.5A per air mover + ~7.5A per commercial dehumidifier
  const estimatedAmpDraw = Number((airMovers * 2.5 + dehumidifierUnits * 7.5).toFixed(1));
  const dedicatedCircuitsNeeded = Math.max(1, Math.ceil(estimatedAmpDraw / 12)); // 80% of 15A circuit

  const estimatedDryingDays = profile.dryingDaysBase + (depthInches >= 3 ? 1 : 0) + (category === 3 ? 1 : 0);

  const safetyWarnings = [];
  if (depthInches >= 1) {
    safetyWarnings.push("Shut off electrical breakers serving wet rooms from a dry area before entering standing water.");
  }
  if (category >= 2) {
    safetyWarnings.push("Wear N95/P100 respirator, nitrile gloves, and splash eye protection; discard saturated carpet pad.");
  }
  if (category === 3) {
    safetyWarnings.push("Category 3 (black water): establish containment and remove wet porous drywall/insulation 12-24 in above wet line.");
  }
  if (surface === "hardwood" && depthInches >= 0.5) {
    safetyWarnings.push("Hardwood subfloor cavities often require specialized mat/panel drying to reduce cupping.");
  }
  if (waterWeightLbs >= 2500) {
    safetyWarnings.push("High standing water weight (>2,500 lb) on elevated floors can stress joists; verify structural safety.");
  }

  return {
    areaSqFt,
    roomVolumeCuFt,
    standingWaterGallons,
    surfaceRetentionGallons,
    totalExtractableGallons,
    totalExtractableLiters,
    waterWeightLbs,
    estimatedExtractionHours,
    estimatedDryingDays,
    surface,
    surfaceLabel: profile.label,
    category,
    categoryGuidance: CATEGORY_NOTES[category],
    equipment: {
      pumpTier,
      effectiveGpm,
      airMovers,
      dehumidifierPintsPerDay,
      dehumidifierUnits,
      estimatedAmpDraw,
      dedicatedCircuitsNeeded
    },
    safetyWarnings,
    disclaimer: DISCLAIMER
  };
}

function planMultiRoomExtraction(inputs) {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new RangeError("inputs must be a non-empty array of room specifications.");
  }
  const rooms = inputs.map((r) => planWaterExtraction(r));
  const totalAreaSqFt = Number(rooms.reduce((s, r) => s + r.areaSqFt, 0).toFixed(2));
  const totalExtractableGallons = Number(rooms.reduce((s, r) => s + r.totalExtractableGallons, 0).toFixed(1));
  const totalWaterWeightLbs = Number(rooms.reduce((s, r) => s + r.waterWeightLbs, 0).toFixed(1));
  const combinedExtractionHours = Number(rooms.reduce((s, r) => s + r.estimatedExtractionHours, 0).toFixed(2));
  const totalAirMovers = rooms.reduce((s, r) => s + r.equipment.airMovers, 0);
  const totalDehumidifierPintsPerDay = rooms.reduce((s, r) => s + r.equipment.dehumidifierPintsPerDay, 0);
  const maxCategory = Math.max(...rooms.map((r) => r.category));
  return {
    rooms,
    totalAreaSqFt,
    totalExtractableGallons,
    totalWaterWeightLbs,
    combinedExtractionHours,
    totalAirMovers,
    totalDehumidifierPintsPerDay,
    maxCategory,
    disclaimer: DISCLAIMER
  };
}

globalThis.ToolA = { GALLONS_PER_CU_FT, LBS_PER_GALLON, LITERS_PER_GALLON, SURFACE_PROFILES, CATEGORY_NOTES, planWaterExtraction, planMultiRoomExtraction };
