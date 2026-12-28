import test from "node:test";
import assert from "node:assert/strict";
import { planWaterExtraction } from "../src/index.js";

test("calculates standing water volume and equipment for flooded room", () => {
  const r = planWaterExtraction({ lengthFt: 20, widthFt: 15, depthInches: 2, surface: "carpet", category: 1 });
  assert.equal(r.areaSqFt, 300);
  assert.ok(r.standingGallons > 370 && r.standingGallons < 380);
  assert.ok(r.totalGallons > r.standingGallons);
  assert.equal(r.baselineAirMovers, 5);
  assert.equal(r.baselineLgrDehumidifiers, 3);
});

test("escalates equipment for category 3 water", () => {
  const r = planWaterExtraction({ lengthFt: 10, widthFt: 10, depthInches: 1, surface: "concrete", category: 3 });
  assert.match(r.equipmentTier, /truck-mount/i);
});

test("rejects invalid dimensions", () => {
  assert.throws(() => planWaterExtraction({ lengthFt: 0, widthFt: 10, depthInches: 1 }));
});
