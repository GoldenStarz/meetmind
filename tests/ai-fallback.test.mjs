import assert from "node:assert/strict";
import test from "node:test";

// The fallback engine is what runs with no Gemini key configured, so make
// sure these tests never call the live API even on a developer machine
// that has a key in its environment.
delete process.env.GEMINI_API_KEY;

const { extractActionItems, summarizeNotes } = await import("../lib/ai.js");

test("fallback extraction keeps short TODO and commitment lines", async () => {
  const { items, aiMode } = await extractActionItems(
    "Sync",
    [
      "TODO: Book room.",
      "Priya will send notes.",
      "Action: Sneha to call the client tomorrow.",
    ].join("\n"),
    ["Priya Nair", "Sneha Rao"],
  );

  assert.equal(aiMode, "fallback");
  assert.deepEqual(items, [
    { text: "Book room", owner: "Unassigned", dueDate: null },
    { text: "Send notes", owner: "Priya Nair", dueDate: null },
    { text: "Call the client tomorrow", owner: "Sneha Rao", dueDate: null },
  ]);
});

test("fallback extraction handles bullet lists and removes duplicates", async () => {
  const { items } = await extractActionItems(
    "Planning",
    [
      "- TODO: Draft the agenda for Monday.",
      "• Rohan agreed to review the scope document.",
      "- TODO: Draft the agenda for Monday.",
    ].join("\n"),
    ["Rohan Mehta"],
  );

  assert.deepEqual(items, [
    { text: "Draft the agenda for Monday", owner: "Unassigned", dueDate: null },
    { text: "Review the scope document", owner: "Rohan Mehta", dueDate: null },
  ]);
});

test("fallback summary reports decisions separately", async () => {
  const { summary, aiMode } = await summarizeNotes(
    "Launch review",
    "The team reviewed the launch checklist in detail today. " +
      "We decided to postpone the public launch by one week. " +
      "Marketing will prepare the announcement for the new date.",
  );

  assert.equal(aiMode, "fallback");
  assert.match(summary, /Key points:/);
  assert.match(summary, /Decisions:\n• We decided to postpone/);
});
