import assert from "node:assert/strict";
import test from "node:test";
import { Clock } from "./animation-clock.ts";

test("starts at 0 on its first frame and ends at 1", () => {
  const clock = new Clock(200);
  assert.equal(clock.at(5000), 0);
  assert.equal(clock.at(5100), 0.5);
  assert.equal(clock.at(9000), 1);
});

test("an earlier timestamp never gives negative or invalid progress", () => {
  const clock = new Clock(200);
  clock.at(5000);
  assert.equal(clock.at(4990), 0);
  assert.ok(Number.isFinite(clock.at(4990) ** 1.7));
});
