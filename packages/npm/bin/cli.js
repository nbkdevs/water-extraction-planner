#!/usr/bin/env node
import { planWaterExtraction } from "../src/index.js";

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};
if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: water-extraction-planner --length 20 --width 15 --depth 2 --surface carpet --category 1");
  process.exit(0);
}
console.log(JSON.stringify(planWaterExtraction({
  lengthFt: Number(getArg("--length", "20")),
  widthFt: Number(getArg("--width", "15")),
  depthInches: Number(getArg("--depth", "2")),
  surface: getArg("--surface", "carpet"),
  category: Number(getArg("--category", "1"))
}), null, 2));
