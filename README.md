# Emergency Water Extraction Planner

Open-source JavaScript (npm) and Python (PyPI) library + CLI for estimating standing water volume, surface retention, pump capacity tier, extraction hours, electrical amp draw, and IICRC S500-style baseline drying equipment.

Part of the [water damage restoration Seagoville](https://waterdamageseagoville.com/) homeowner and technician toolkit.

## Try it in your browser

Open `web/index.html` in any browser. No install and no sign-up; everything runs locally. Add each flooded room with size, water depth, floor type and water category to see gallons and weight of water, pump-out time, pump tier, air movers, dehumidifiers, circuits and safety notes. It uses the same calculation logic as the npm and PyPI packages (`web/calc.js`).

## Formula Basis

- **Volume & Weight:** `area_sq_ft × (depth_in / 12) × 7.48052 gal/ft³`, `8.3454 lb/gal`, `3.78541 L/gal`
- **Surface Retention:** 0.02 gal/ft² (tile) to 0.35 gal/ft² (carpet + pad)
- **Drying Gear:** Baseline 1 air mover per ~55 sq ft of wet floor area, dehumidifier AHAM pints/day scaled by room volume and water class, and 80% 15A circuit amp-draw check

## Packages & Mirrors

- **npm**: `water-extraction-planner` (`packages/npm/`)
- **PyPI**: `water-extraction-planner` (`packages/pypi/`)
- **GitLab Mirror**: `README-gitlab.md`
- **Product Hunt & Peerlist Listings**: `listings/`

## Companion Tools

- [Mold Growth Risk Calculator](https://github.com/nbkdevs/mold-growth-risk)
- [Water Damage Restoration Cost Estimator](https://github.com/nbkdevs/restoration-cost-estimator)
- [Flood Cleanup Supplies Calculator](https://github.com/nbkdevs/flood-cleanup-supplies)
- [Sewer Backup Triage Assistant](https://github.com/nbkdevs/sewer-backup-triage)

*General guidance and informational estimates only. Makes no health claims or insurance coverage promises and is not a substitute for an on-site professional inspection.*
