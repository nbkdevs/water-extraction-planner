from __future__ import annotations

import argparse
import json
import sys
from typing import Optional, Sequence

from .planner import SURFACE_PROFILES, plan_water_extraction


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="water-extraction-planner",
        description="Estimate standing water volume, pump capacity tier, extraction time, and baseline drying equipment.",
    )
    p.add_argument("--length", type=float, required=True, help="Room length in feet (> 0)")
    p.add_argument("--width", type=float, required=True, help="Room width in feet (> 0)")
    p.add_argument("--depth", type=float, required=True, help="Average standing water depth in inches (>= 0)")
    p.add_argument("--surface", choices=list(SURFACE_PROFILES.keys()), default="carpet", help="Flooring surface")
    p.add_argument("--category", type=int, choices=[1, 2, 3], default=1, help="Water category (1=clean, 2=gray, 3=black)")
    p.add_argument("--ceiling", type=float, default=8.0, help="Ceiling height in feet (default: 8)")
    p.add_argument("--pump-gpm", type=float, default=None, help="Optional override for effective pump GPM")
    p.add_argument("--json", action="store_true", dest="as_json", help="Print JSON output")
    return p


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        plan = plan_water_extraction(
            length_ft=args.length,
            width_ft=args.width,
            depth_inches=args.depth,
            surface=args.surface,
            category=args.category,
            ceiling_height_ft=args.ceiling,
            pump_gpm=args.pump_gpm,
        )
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2

    if args.as_json:
        print(json.dumps(plan.to_dict(), indent=2))
        return 0

    print("Emergency Water Extraction Plan")
    print(f"  Area / Volume : {plan.area_sq_ft} sq ft ({plan.room_volume_cu_ft} cu ft)")
    print(f"  Surface       : {plan.surface_label} | Category {plan.category}")
    print(f"  Total Water   : {plan.total_extractable_gallons} gal ({plan.total_extractable_liters} L, {plan.water_weight_lbs} lb)")
    print(f"  Pump Tier     : {plan.equipment.pump_tier}")
    print(f"  Extraction    : ~{plan.estimated_extraction_hours} hrs | Drying: ~{plan.estimated_drying_days} days")
    print(f"  Drying Gear   : {plan.equipment.air_movers} air movers, {plan.equipment.dehumidifier_pints_per_day} PPD dehu ({plan.equipment.dehumidifier_units} unit(s))")
    print(f"  Power Draw    : ~{plan.equipment.estimated_amp_draw} A ({plan.equipment.dedicated_circuits_needed}x 15A circuit(s))")
    for w in plan.safety_warnings:
        print(f"  Warning       : {w}")
    print(f"\n{plan.disclaimer}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
