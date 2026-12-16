/**
 * Validation helpers shared by the API route handlers.
 */

/**
 * True only for a real calendar date in "yyyy-mm-dd" form.
 *
 * A shape check alone accepts impossible dates such as "2026-02-30" or
 * "2026-13-01", which then sort and display as if they were real due
 * dates. Round-tripping through Date.UTC rejects those, because the
 * overflow rolls into a different month/day.
 */
export function isValidDateOnly(value) {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}
