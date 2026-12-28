# Emergency Water Extraction Planner

Estimate standing water volume, water load weight on subfloors, recommended extraction pump tier, pump-out time, and baseline drying setup from room dimensions, water depth, flooring surface, and water category.

Built for homeowners and property managers planning [water damage restoration Seagoville](https://waterdamageseagoville.com/).

## Engineering & Formula Basis
- **Standing volume**: `area_sq_ft * (depth_in / 12) * 7.48052` US gallons plus saturated porous retention (~0.35 gal/sq ft for carpet + pad).
- **Floor load weight**: `total_gallons * 8.3454` lbs.
- **Equipment tiering**: Portable wet/dry extractor (<150 gal), submersible utility pump + weighted extraction (150–800 gal), or high-capacity trash/submersible pump + truck-mount extractor (>800 gal or Category 3).
- **Baseline drying gear (IICRC S500-style rule of thumb)**: 1 high-velocity air mover per 60 sq ft (min 2) and 1 LGR dehumidifier per 1,100 cu ft.

> **Disclaimer:** Estimates and triage steps are for general informational and planning guidance only. They are not a substitute for an on-site professional inspection, make no health or medical claims, and do not guarantee insurance coverage.

## Packages & Listings
- **npm**: `water-extraction-planner` (`packages/npm/`)
- **PyPI**: `water-extraction-planner` (`packages/pypi/`)
- **Product Hunt**: `listings/product-hunt.md`
- **Peerlist**: `listings/peerlist.md`

## Related Seagoville Water Damage Tools
- [Mold Growth Risk Calculator](https://github.com/nbkdevs/mold-growth-risk)
- [Water Damage Restoration Cost Estimator](https://github.com/nbkdevs/restoration-cost-estimator)
- [Flood Cleanup Supplies Calculator](https://github.com/nbkdevs/flood-cleanup-supplies)
- [Sewer Backup Triage Assistant](https://github.com/nbkdevs/sewer-backup-triage)
