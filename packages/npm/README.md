# water-extraction-planner

Calculate standing water volume (gallons and liters), water weight, pump capacity tier, extraction hours, electrical amp draw, and baseline drying equipment (air movers + AHAM dehumidifier capacity) from room dimensions and water depth.

Built alongside [water damage restoration Seagoville](https://waterdamageseagoville.com/) planning resources.

## Install

```bash
npm install water-extraction-planner
```

## Usage

```js
import { planWaterExtraction } from "water-extraction-planner";

const plan = planWaterExtraction({
  lengthFt: 20,
  widthFt: 15,
  depthInches: 2.5,
  surface: "carpet",
  category: 2
});
console.log(plan.totalExtractableGallons, plan.equipment);
```

## CLI

```bash
npx water-extraction-planner --length 20 --width 15 --depth 2.5 --surface carpet --category 2
npx water-extraction-planner --help
```

## Formula Basis

- **Standing water:** `area_sq_ft * (depth_in / 12) * 7.48052 gal/cu ft` (8.3454 lb/gal)
- **Surface retention:** 0.02–0.35 gal/sq ft depending on tile, concrete, hardwood, or carpet+pad
- **Drying gear:** IICRC S500-style baseline of 1 air mover per ~55 sq ft of wet floor area and dehumidifier AHAM pints/day scaled by room cubic volume and water class

## Links

- [GitHub Repository](https://github.com/nbkdevs/water-extraction-planner)
- [Mold Growth Risk Calculator](https://github.com/nbkdevs/mold-growth-risk)

*Informational estimate only. Not a substitute for an on-site professional inspection.*
