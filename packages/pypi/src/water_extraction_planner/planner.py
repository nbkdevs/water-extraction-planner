"""Emergency Water Extraction Planner.

Calculates standing water volume, surface retention, water weight, pump capacity tier,
extraction time, electrical draw, and IICRC S500-style baseline drying equipment.
Informational estimate only — not a substitute for an on-site professional inspection.
"""
from __future__ import annotations

import math
from dataclasses import asdict, dataclass
from typing import Dict, List, Optional, Sequence

GALLONS_PER_CU_FT = 7.48052
LBS_PER_GALLON = 8.3454
LITERS_PER_GALLON = 3.78541

SURFACE_PROFILES: Dict[str, Dict[str, object]] = {
    "concrete": {"retention": 0.03, "factor": 1.0, "drying_days": 2, "label": "Concrete slab"},
    "tile": {"retention": 0.02, "factor": 0.95, "drying_days": 2, "label": "Tile / vinyl"},
    "hardwood": {"retention": 0.12, "factor": 1.25, "drying_days": 4, "label": "Hardwood flooring"},
    "carpet": {"retention": 0.35, "factor": 1.45, "drying_days": 3, "label": "Carpet + pad"},
}

CATEGORY_NOTES: Dict[int, str] = {
    1: "Category 1 (Clean water): Standard extraction and structural drying.",
    2: "Category 2 (Gray water): PPE, antimicrobial treatment, and carpet pad removal typically required.",
    3: "Category 3 (Black/sewage water): Full PPE, containment, and removal of saturated porous materials required.",
}

DISCLAIMER = (
    "Informational estimate only based on standard volume conversions and IICRC S500-style "
    "rules of thumb. Not a substitute for an on-site professional inspection."
)


@dataclass(frozen=True)
class ExtractionInput:
    length_ft: float
    width_ft: float
    depth_inches: float
    surface: str = "carpet"
    category: int = 1
    ceiling_height_ft: float = 8.0
    pump_gpm: Optional[float] = None


@dataclass(frozen=True)
class EquipmentRecommendation:
    pump_tier: str
    effective_gpm: float
    air_movers: int
    dehumidifier_pints_per_day: int
    dehumidifier_units: int
    estimated_amp_draw: float
    dedicated_circuits_needed: int


@dataclass(frozen=True)
class ExtractionPlan:
    area_sq_ft: float
    room_volume_cu_ft: float
    standing_water_gallons: float
    surface_retention_gallons: float
    total_extractable_gallons: float
    total_extractable_liters: float
    water_weight_lbs: float
    estimated_extraction_hours: float
    estimated_drying_days: int
    surface: str
    surface_label: str
    category: int
    category_guidance: str
    equipment: EquipmentRecommendation
    safety_warnings: List[str]
    disclaimer: str

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


@dataclass(frozen=True)
class MultiRoomExtractionPlan:
    rooms: List[ExtractionPlan]
    total_area_sq_ft: float
    total_extractable_gallons: float
    total_water_weight_lbs: float
    combined_extraction_hours: float
    total_air_movers: int
    total_dehumidifier_pints_per_day: int
    max_category: int
    disclaimer: str

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


def _select_pump(total_gallons: float, override_gpm: Optional[float]) -> tuple[str, float]:
    if override_gpm is not None:
        if not math.isfinite(override_gpm) or override_gpm <= 0:
            raise ValueError("pump_gpm must be a positive finite number.")
        return (f"Custom pump ({override_gpm:g} GPM)", float(override_gpm))
    if total_gallons <= 50:
        return ("Commercial wet-dry vac (6 GPM effective)", 6.0)
    if total_gallons <= 400:
        return ("Portable extractor / utility submersible pump (15 GPM effective)", 15.0)
    if total_gallons <= 1500:
        return ("Heavy-duty submersible trash/sump pump (35 GPM effective)", 35.0)
    return ("Truck-mounted extraction unit + high-capacity pump (60 GPM effective)", 60.0)


def plan_water_extraction(
    length_ft: float,
    width_ft: float,
    depth_inches: float,
    surface: str = "carpet",
    category: int = 1,
    ceiling_height_ft: float = 8.0,
    pump_gpm: Optional[float] = None,
) -> ExtractionPlan:
    if not (math.isfinite(length_ft) and length_ft > 0):
        raise ValueError("length_ft must be a positive finite number.")
    if not (math.isfinite(width_ft) and width_ft > 0):
        raise ValueError("width_ft must be a positive finite number.")
    if not (math.isfinite(depth_inches) and 0 <= depth_inches <= 120):
        raise ValueError("depth_inches must be between 0 and 120.")
    if not (math.isfinite(ceiling_height_ft) and ceiling_height_ft > 0):
        raise ValueError("ceiling_height_ft must be a positive finite number.")
    if surface not in SURFACE_PROFILES:
        raise ValueError(f"Unsupported surface '{surface}'. Valid: {', '.join(SURFACE_PROFILES)}")
    if category not in (1, 2, 3):
        raise ValueError("category must be 1, 2, or 3.")

    profile = SURFACE_PROFILES[surface]
    area = round(length_ft * width_ft, 2)
    volume = round(area * ceiling_height_ft, 1)
    standing = round(area * (depth_inches / 12.0) * GALLONS_PER_CU_FT, 1)
    retention = round(area * float(profile["retention"]), 1)
    total_gal = round(standing + retention, 1)
    total_liters = round(total_gal * LITERS_PER_GALLON, 1)
    weight_lbs = round(total_gal * LBS_PER_GALLON, 1)

    pump_tier, eff_gpm = _select_pump(total_gal, pump_gpm)
    raw_hours = (total_gal / (eff_gpm * 60.0)) * float(profile["factor"])
    est_hours = round(max(0.5, 0.35 + raw_hours), 2)

    air_movers = max(2, math.ceil(area / 55.0))
    divisor = 40.0 if (depth_inches >= 2.0 or surface == "hardwood") else (50.0 if surface == "carpet" else 60.0)
    dehu_ppd = max(55, math.ceil((volume / divisor) / 5.0) * 5)
    dehu_units = max(1, math.ceil(dehu_ppd / 85.0))
    amp_draw = round(air_movers * 2.5 + dehu_units * 7.5, 1)
    circuits = max(1, math.ceil(amp_draw / 12.0))
    drying_days = int(profile["drying_days"]) + (1 if depth_inches >= 3.0 else 0) + (1 if category == 3 else 0)

    warnings: List[str] = []
    if depth_inches >= 1.0:
        warnings.append("Shut off electrical breakers serving wet rooms from a dry area before entering standing water.")
    if category >= 2:
        warnings.append("Wear N95/P100 respirator, nitrile gloves, and splash eye protection; discard saturated carpet pad.")
    if category == 3:
        warnings.append("Category 3 (black water): establish containment and remove wet porous drywall/insulation 12-24 in above wet line.")
    if surface == "hardwood" and depth_inches >= 0.5:
        warnings.append("Hardwood subfloor cavities often require specialized mat/panel drying to reduce cupping.")
    if weight_lbs >= 2500.0:
        warnings.append("High standing water weight (>2,500 lb) on elevated floors can stress joists; verify structural safety.")

    return ExtractionPlan(
        area_sq_ft=area,
        room_volume_cu_ft=volume,
        standing_water_gallons=standing,
        surface_retention_gallons=retention,
        total_extractable_gallons=total_gal,
        total_extractable_liters=total_liters,
        water_weight_lbs=weight_lbs,
        estimated_extraction_hours=est_hours,
        estimated_drying_days=drying_days,
        surface=surface,
        surface_label=str(profile["label"]),
        category=category,
        category_guidance=CATEGORY_NOTES[category],
        equipment=EquipmentRecommendation(
            pump_tier=pump_tier,
            effective_gpm=eff_gpm,
            air_movers=air_movers,
            dehumidifier_pints_per_day=dehu_ppd,
            dehumidifier_units=dehu_units,
            estimated_amp_draw=amp_draw,
            dedicated_circuits_needed=circuits,
        ),
        safety_warnings=warnings,
        disclaimer=DISCLAIMER,
    )


def plan_multi_room_extraction(rooms: Sequence[ExtractionInput]) -> MultiRoomExtractionPlan:
    if not rooms:
        raise ValueError("rooms must be a non-empty sequence.")
    plans = [
        plan_water_extraction(
            length_ft=r.length_ft,
            width_ft=r.width_ft,
            depth_inches=r.depth_inches,
            surface=r.surface,
            category=r.category,
            ceiling_height_ft=r.ceiling_height_ft,
            pump_gpm=r.pump_gpm,
        )
        for r in rooms
    ]
    return MultiRoomExtractionPlan(
        rooms=plans,
        total_area_sq_ft=round(sum(p.area_sq_ft for p in plans), 2),
        total_extractable_gallons=round(sum(p.total_extractable_gallons for p in plans), 1),
        total_water_weight_lbs=round(sum(p.water_weight_lbs for p in plans), 1),
        combined_extraction_hours=round(sum(p.estimated_extraction_hours for p in plans), 2),
        total_air_movers=sum(p.equipment.air_movers for p in plans),
        total_dehumidifier_pints_per_day=sum(p.equipment.dehumidifier_pints_per_day for p in plans),
        max_category=max(p.category for p in plans),
        disclaimer=DISCLAIMER,
    )
