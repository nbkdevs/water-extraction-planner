const GALLONS_PER_CU_FT = 7.48052;
const LBS_PER_GALLON = 8.3454;
const LITERS_PER_GALLON = 3.78541;

const SURFACE_PROFILES = {
  concrete: { retentionGalPerSqFt: 0.03, extractionFactor: 1.0, label: "Concrete slab" },
  tile: { retentionGalPerSqFt: 0.02, extractionFactor: 0.95, label: "Tile / vinyl" },
  hardwood: { retentionGalPerSqFt: 0.12, extractionFactor: 1.25, label: "Hardwood flooring" },
  carpet: { retentionGalPerSqFt: 0.35, extractionFactor: 1.45, label: "Carpet + pad" }
};

const CATEGORY_NOTES = {
  1: "Category 1 (Clean water): Standard extraction and structural drying.",
  2: "Category 2 (Gray water): PPE, antimicrobial treatment, and carpet pad removal typically required.",
  3: "Category 3 (Black/sewage water): Full PPE, containment, and removal of saturated porous materials required."
};

export function planWaterExtraction({
  lengthFt,
  widthFt,
  depthInches,
  surface = "carpet",
  category = 1,
  ceilingHeightFt = 8
}) {
  if (!(lengthFt > 0) || !(widthFt > 0)) {
    throw new Error("lengthFt and widthFt must be positive numbers.");
  }
  if (depthInches < 0) {
    throw new Error("depthInches cannot be negative.");
  }
  const profile = SURFACE_PROFILES[surface];
  if (!profile) {
    throw new Error("Unsupported surface: " + surface);
  }
  if (![1, 2, 3].includes(Number(category))) {
    throw new Error("category must be 1, 2, or 3.");
  }

  const areaSqFt = Number((lengthFt * widthFt).toFixed(2));
  const standingGallons = areaSqFt * (depthInches / 12) * GALLONS_PER_CU_FT;
  const absorbedGallons = depthInches > 0 ? areaSqFt * profile.retentionGalPerSqFt : areaSqFt * profile.retentionGalPerSqFt * 0.5;
  const totalGallons = Number((standingGallons + absorbedGallons).toFixed(1));
  const totalLiters = Number((totalGallons * LITERS_PER_GALLON).toFixed(1));
  const weightLbs = Number((totalGallons * LBS_PER_GALLON).toFixed(1));

  let equipmentTier, effectiveGph;
  if (Number(category) === 3 || totalGallons >= 800) {
    equipmentTier = "Trash / high-capacity submersible pump + truck-mount extractor";
    effectiveGph = 2400;
  } else if (totalGallons >= 150 || depthInches >= 1.5) {
    equipmentTier = "Submersible utility pump + weighted extraction pass";
    effectiveGph = 1100;
  } else {
    equipmentTier = "Commercial portable wet/dry extractor";
    effectiveGph = 160;
  }

  const pumpHours = Number(Math.max(0.5, (totalGallons / effectiveGph) * profile.extractionFactor + 0.35).toFixed(2));
  const airMovers = Math.max(2, Math.ceil(areaSqFt / 60));
  const lgrDehumidifiers = Math.max(1, Math.ceil((areaSqFt * ceilingHeightFt) / 1100));

  return {
    areaSqFt,
    surface: profile.label,
    category: Number(category),
    standingGallons: Number(standingGallons.toFixed(1)),
    absorbedGallons: Number(absorbedGallons.toFixed(1)),
    totalGallons,
    totalLiters,
    weightLbs,
    equipmentTier,
    effectiveGph,
    estimatedExtractionHours: pumpHours,
    baselineAirMovers: airMovers,
    baselineLgrDehumidifiers: lgrDehumidifiers,
    categoryGuidance: CATEGORY_NOTES[Number(category)],
    disclaimer: "Estimate for general planning only; not a substitute for an on-site professional inspection."
  };
}
