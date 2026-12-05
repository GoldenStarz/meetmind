import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";


/**
 * GET /api/actions — every action item across all meetings.
 * Used by the global Action Items page and the dashboard statistics.
 */
export async function GET() {
  const db = await readDb();
  const actions = [...db.actions].sort(
    (a, b) => Number(a.done) - Number(b.done) || +new Date(a.createdAt) - +new Date(b.createdAt),
  );
  return NextResponse.json({ actions });
}
