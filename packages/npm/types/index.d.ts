export type SurfaceType = "concrete" | "tile" | "hardwood" | "carpet";
export type WaterCategory = 1 | 2 | 3;

export interface ExtractionInput {
  lengthFt: number;
  widthFt: number;
  depthInches: number;
  surface?: SurfaceType;
  category?: WaterCategory;
  ceilingHeightFt?: number;
  pumpGpm?: number;
}

export interface EquipmentRecommendation {
  pumpTier: string;
  effectiveGpm: number;
  airMovers: number;
  dehumidifierPintsPerDay: number;
  dehumidifierUnits: number;
  estimatedAmpDraw: number;
  dedicatedCircuitsNeeded: number;
}

export interface ExtractionPlan {
  areaSqFt: number;
  roomVolumeCuFt: number;
  standingWaterGallons: number;
  surfaceRetentionGallons: number;
  totalExtractableGallons: number;
  totalExtractableLiters: number;
  waterWeightLbs: number;
  estimatedExtractionHours: number;
  estimatedDryingDays: number;
  surface: SurfaceType;
  surfaceLabel: string;
  category: WaterCategory;
  categoryGuidance: string;
  equipment: EquipmentRecommendation;
  safetyWarnings: string[];
  disclaimer: string;
}

export interface MultiRoomExtractionPlan {
  rooms: ExtractionPlan[];
  totalAreaSqFt: number;
  totalExtractableGallons: number;
  totalWaterWeightLbs: number;
  combinedExtractionHours: number;
  totalAirMovers: number;
  totalDehumidifierPintsPerDay: number;
  maxCategory: WaterCategory;
  disclaimer: string;
}

export function planWaterExtraction(input: ExtractionInput): ExtractionPlan;
export function planMultiRoomExtraction(inputs: ExtractionInput[]): MultiRoomExtractionPlan;
export const SURFACE_PROFILES: Record<SurfaceType, { retentionGalPerSqFt: number; extractionFactor: number; dryingDaysBase: number; label: string }>;
