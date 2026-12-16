import assert from "node:assert/strict";
import test from "node:test";

import {
  compareActionItems,
  isOverdue,
  todayDateOnly,
} from "../lib/actionItems.js";

test("todayDateOnly formats the local date as yyyy-mm-dd", () => {
  assert.equal(todayDateOnly(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

test("isOverdue only flags open items whose due date has passed", () => {
  const today = "2026-12-15";
  assert.equal(isOverdue({ done: false, dueDate: "2026-12-14" }, today), true);
  assert.equal(isOverdue({ done: false, dueDate: "2026-12-15" }, today), false);
  assert.equal(isOverdue({ done: false, dueDate: "2026-12-16" }, today), false);
  assert.equal(isOverdue({ done: true, dueDate: "2026-12-14" }, today), false);
  assert.equal(isOverdue({ done: false, dueDate: null }, today), false);
});

test("compareActionItems puts overdue first and completed last", () => {
  const items = [
    { id: "done", done: true, dueDate: "2026-12-01", createdAt: "2026-12-01" },
    { id: "no-date", done: false, dueDate: null, createdAt: "2026-12-02" },
    { id: "future", done: false, dueDate: "2026-12-20", createdAt: "2026-12-03" },
    { id: "overdue", done: false, dueDate: "2026-12-10", createdAt: "2026-12-04" },
  ];

  assert.deepEqual(
    [...items].sort(compareActionItems).map((a) => a.id),
    ["overdue", "future", "no-date", "done"],
  );
});
