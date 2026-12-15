/**
 * Shared helpers for action items, used by the dashboard, the global
 * action-items page, and each meeting's checklist.
 *
 * Due dates are stored as date-only strings ("yyyy-mm-dd"), so overdue
 * checks compare strings against today's local date. Comparing date-only
 * strings lexicographically is chronological, and using the local date
 * avoids an item flipping to "overdue" at UTC midnight instead of the
 * user's own midnight.
 */

/** Today's date in local time as "yyyy-mm-dd". */
export function todayDateOnly(now = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** An action item is overdue when it is still open and its due date has passed. */
export function isOverdue(action, today = todayDateOnly()) {
  return !action.done && Boolean(action.dueDate) && action.dueDate < today;
}

/**
 * Display order for action items: open items first, earliest due date
 * first (so overdue items surface at the top), items with no due date
 * after dated ones, then oldest first. Completed items go last.
 */
export function compareActionItems(a, b) {
  if (a.done !== b.done) return a.done ? 1 : -1;
  if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
    return a.dueDate < b.dueDate ? -1 : 1;
  }
  if (Boolean(a.dueDate) !== Boolean(b.dueDate)) return a.dueDate ? -1 : 1;
  return +new Date(a.createdAt) - +new Date(b.createdAt);
}
