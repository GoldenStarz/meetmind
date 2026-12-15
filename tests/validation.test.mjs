import assert from "node:assert/strict";
import test from "node:test";

import { isValidDateOnly } from "../lib/validation.js";

test("isValidDateOnly accepts real calendar dates", () => {
  assert.equal(isValidDateOnly("2026-12-15"), true);
  assert.equal(isValidDateOnly("2028-02-29"), true); // leap year
});

test("isValidDateOnly rejects impossible or malformed dates", () => {
  assert.equal(isValidDateOnly("2026-02-30"), false);
  assert.equal(isValidDateOnly("2026-02-29"), false); // not a leap year
  assert.equal(isValidDateOnly("2026-13-01"), false);
  assert.equal(isValidDateOnly("2026-00-10"), false);
  assert.equal(isValidDateOnly("15-12-2026"), false);
  assert.equal(isValidDateOnly("2026-12-15T00:00:00Z"), false);
  assert.equal(isValidDateOnly(""), false);
  assert.equal(isValidDateOnly(null), false);
  assert.equal(isValidDateOnly(undefined), false);
  assert.equal(isValidDateOnly(20261215), false);
});
