#!/usr/bin/env node
import { planWaterExtraction } from "../src/index.js";

const HELP = `water-extraction-planner — Estimate standing water volume, pump tier, extraction time, and drying gear.

Usage:
  water-extraction-planner --length <ft> --width <ft> --depth <in> [options]

Options:
  --length <ft>     Room length in feet (required, > 0)
  --width <ft>      Room width in feet (required, > 0)
  --depth <in>      Average standing water depth in inches (required, >= 0)
  --surface <type>  concrete | tile | hardwood | carpet (default: carpet)
  --category <1-3>  Water category 1 (clean), 2 (gray), 3 (black) (default: 1)
  --ceiling <ft>    Ceiling height in feet (default: 8)
  --pump-gpm <num>  Override effective pump rate in GPM
  --json            Output machine-readable JSON
  -h, --help        Show this help message

Example:
  water-extraction-planner --length 20 --width 15 --depth 2.5 --surface carpet --category 2
`;

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
  console.log(HELP);
  process.exit(0);
}

const getArg = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};

try {
  const input = {
    lengthFt: Number(getArg("--length")),
    widthFt: Number(getArg("--width")),
    depthInches: Number(getArg("--depth")),
    surface: getArg("--surface", "carpet"),
    category: Number(getArg("--category", "1")),
    ceilingHeightFt: Number(getArg("--ceiling", "8"))
  };
  const customPump = getArg("--pump-gpm");
  if (customPump !== undefined) input.pumpGpm = Number(customPump);

  const plan = planWaterExtraction(input);
  if (args.includes("--json")) {
    console.log(JSON.stringify(plan, null, 2));
  } else {
    console.log(`Emergency Water Extraction Plan`);
    console.log(`  Area / Volume : ${plan.areaSqFt} sq ft (${plan.roomVolumeCuFt} cu ft)`);
    console.log(`  Surface       : ${plan.surfaceLabel} | Category ${plan.category}`);
    console.log(`  Total Water   : ${plan.totalExtractableGallons} gal (${plan.totalExtractableLiters} L, ${plan.waterWeightLbs} lb)`);
    console.log(`  Pump Tier     : ${plan.equipment.pumpTier}`);
    console.log(`  Extraction    : ~${plan.estimatedExtractionHours} hrs | Drying: ~${plan.estimatedDryingDays} days`);
    console.log(`  Drying Gear   : ${plan.equipment.airMovers} air movers, ${plan.equipment.dehumidifierPintsPerDay} PPD dehu (${plan.equipment.dehumidifierUnits} unit(s))`);
    console.log(`  Power Draw    : ~${plan.equipment.estimatedAmpDraw} A (${plan.equipment.dedicatedCircuitsNeeded}x 15A circuit(s))`);
    if (plan.safetyWarnings.length) {
      console.log(`  Safety Notes  :`);
      for (const w of plan.safetyWarnings) console.log(`    - ${w}`);
    }
    console.log(`\n${plan.disclaimer}`);
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
