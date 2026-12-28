from dataclasses import dataclass, asdict
import math

GALLONS_PER_CU_FT = 7.48052
LBS_PER_GALLON = 8.3454
LITERS_PER_GALLON = 3.78541

SURFACE_PROFILES = {
    "concrete": (0.03, 1.0, "Concrete slab"),
    "tile": (0.02, 0.95, "Tile / vinyl"),
    "hardwood": (0.12, 1.25, "Hardwood flooring"),
    "carpet": (0.35, 1.45, "Carpet + pad"),
}

CATEGORY_NOTES = {
    1: "Category 1 (Clean water): Standard extraction and structural drying.",
    2: "Category 2 (Gray water): PPE, antimicrobial wash, and carpet pad removal typically required.",
    3: "Category 3 (Black/sewage water): Full PPE, containment, and removal of porous materials required.",
}


@dataclass
class ExtractionPlan:
    area_sq_ft: float
    surface: str
    category: int
    standing_gallons: float
    absorbed_gallons: float
    total_gallons: float
    total_liters: float
    weight_lbs: float
    equipment_tier: str
    effective_gph: int
    estimated_extraction_hours: float
    baseline_air_movers: int
    baseline_lgr_dehumidifiers: int
    category_guidance: str
    disclaimer: str

    def to_dict(self):
        return asdict(self)


def plan_water_extraction(length_ft: float, width_ft: float, depth_inches: float, surface: str = "carpet", category: int = 1, ceiling_height_ft: float = 8.0) -> ExtractionPlan:
    if length_ft <= 0 or width_ft <= 0:
        raise ValueError("length_ft and width_ft must be positive.")
    if depth_inches < 0:
        raise ValueError("depth_inches cannot be negative.")
    if surface not in SURFACE_PROFILES:
        raise ValueError("Unsupported surface: " + surface)
    if category not in (1, 2, 3):
        raise ValueError("category must be 1, 2, or 3.")

    retention, factor, label = SURFACE_PROFILES[surface]
    area = round(length_ft * width_ft, 2)
    standing = area * (depth_inches / 12.0) * GALLONS_PER_CU_FT
    absorbed = area * retention if depth_inches > 0 else area * retention * 0.5
    total_gal = round(standing + absorbed, 1)
    total_liters = round(total_gal * LITERS_PER_GALLON, 1)
    weight_lbs = round(total_gal * LBS_PER_GALLON, 1)

    if category == 3 or total_gal >= 800:
        tier, gph = "Trash / high-capacity submersible pump + truck-mount extractor", 2400
    elif total_gal >= 150 or depth_inches >= 1.5:
        tier, gph = "Submersible utility pump + weighted extraction pass", 1100
    else:
        tier, gph = "Commercial portable wet/dry extractor", 160

    hours = round(max(0.5, (total_gal / gph) * factor + 0.35), 2)
    return ExtractionPlan(
        area_sq_ft=area,
        surface=label,
        category=category,
        standing_gallons=round(standing, 1),
        absorbed_gallons=round(absorbed, 1),
        total_gallons=total_gal,
        total_liters=total_liters,
        weight_lbs=weight_lbs,
        equipment_tier=tier,
        effective_gph=gph,
        estimated_extraction_hours=hours,
        baseline_air_movers=max(2, math.ceil(area / 60.0)),
        baseline_lgr_dehumidifiers=max(1, math.ceil((area * ceiling_height_ft) / 1100.0)),
        category_guidance=CATEGORY_NOTES[category],
        disclaimer="Estimate for general planning only; not a substitute for an on-site professional inspection.",
    )
