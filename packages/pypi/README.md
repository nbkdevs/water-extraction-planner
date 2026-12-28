# water-extraction-planner

Typed Python library and CLI for estimating standing water volume, water weight, pump capacity tier, extraction duration, electrical amp draw, and IICRC S500-style baseline drying equipment.

Built alongside [water damage restoration Seagoville](https://waterdamageseagoville.com/) planning resources.

## Install

```bash
pip install water-extraction-planner
```

## Usage

```python
from water_extraction_planner import plan_water_extraction

plan = plan_water_extraction(length_ft=20, width_ft=15, depth_inches=2.5, surface="carpet", category=2)
print(plan.total_extractable_gallons, plan.equipment)
```

## CLI

```bash
water-extraction-planner --length 20 --width 15 --depth 2.5 --surface carpet --category 2
water-extraction-planner --help
```

## Links

- [GitHub Repository](https://github.com/nbkdevs/water-extraction-planner)
- [Mold Growth Risk Calculator](https://github.com/nbkdevs/mold-growth-risk)

*Informational estimate only. Not a substitute for an on-site professional inspection.*
