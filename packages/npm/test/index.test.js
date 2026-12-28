import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { planWaterExtraction, planMultiRoomExtraction } from "../src/index.js";

const cliPath = fileURLToPath(new URL("../bin/cli.js", import.meta.url));

test("calculates standing water, retention, weight, and equipment for carpeted room", () => {
  const res = planWaterExtraction({ lengthFt: 20, widthFt: 15, depthInches: 2, surface: "carpet", category: 2 });
  assert.equal(res.areaSqFt, 300);
  assert.equal(res.roomVolumeCuFt, 2400);
  assert.ok(res.standingWaterGallons > 370 && res.standingWaterGallons < 378);
  assert.equal(res.surfaceRetentionGallons, 105);
  assert.ok(res.equipment.airMovers >= 6);
  assert.ok(res.equipment.dehumidifierPintsPerDay >= 55);
  assert.ok(res.safetyWarnings.length >= 2);
});

test("scales up to truck-mount pump tier for deep large flood", () => {
  const res = planWaterExtraction({ lengthFt: 40, widthFt: 30, depthInches: 4, surface: "concrete", category: 3 });
  assert.ok(res.totalExtractableGallons > 2500);
  assert.match(res.equipment.pumpTier, /Truck-mounted/i);
  assert.ok(res.safetyWarnings.some(w => w.includes("Category 3")));
  assert.ok(res.safetyWarnings.some(w => w.includes("weight")));
});

test("supports custom pumpGpm override", () => {
  const res = planWaterExtraction({ lengthFt: 15, widthFt: 12, depthInches: 1, surface: "tile", pumpGpm: 25 });
  assert.equal(res.equipment.effectiveGpm, 25);
});

test("planMultiRoomExtraction aggregates totals accurately", () => {
  const multi = planMultiRoomExtraction([
    { lengthFt: 12, widthFt: 12, depthInches: 1.5, surface: "carpet", category: 1 },
    { lengthFt: 10, widthFt: 8, depthInches: 2, surface: "hardwood", category: 2 }
  ]);
  assert.equal(multi.rooms.length, 2);
  assert.equal(multi.totalAreaSqFt, 224);
  assert.equal(multi.maxCategory, 2);
  assert.ok(multi.totalAirMovers >= 5);
});

test("validates invalid dimensions, surface, and category", () => {
  assert.throws(() => planWaterExtraction({ lengthFt: 0, widthFt: 10, depthInches: 1 }), RangeError);
  assert.throws(() => planWaterExtraction({ lengthFt: 10, widthFt: 10, depthInches: -1 }), RangeError);
  assert.throws(() => planWaterExtraction({ lengthFt: 10, widthFt: 10, depthInches: 1, surface: "dirt" }), RangeError);
  assert.throws(() => planWaterExtraction({ lengthFt: 10, widthFt: 10, depthInches: 1, category: 4 }), RangeError);
  assert.throws(() => planMultiRoomExtraction([]), RangeError);
});

test("CLI --help and --json work cleanly", () => {
  const helpOut = execFileSync(process.execPath, [cliPath, "--help"], { encoding: "utf8" });
  assert.match(helpOut, /Usage:/);
  const jsonOut = execFileSync(process.execPath, [cliPath, "--length", "16", "--width", "12", "--depth", "2", "--surface", "hardwood", "--json"], { encoding: "utf8" });
  const parsed = JSON.parse(jsonOut);
  assert.equal(parsed.areaSqFt, 192);
  assert.equal(parsed.surface, "hardwood");
});
