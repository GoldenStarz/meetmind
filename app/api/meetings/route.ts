import { NextRequest, NextResponse } from "next/server";
import { newId, readDb, writeDb } from "@/lib/store";
import type { Meeting } from "@/lib/types";


/**
 * GET /api/meetings
 * Optional query filters: ?search=, ?tag=, ?status=
 * Returns meetings sorted by date, newest first.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").toLowerCase();
  const tag = (searchParams.get("tag") ?? "").toLowerCase();
  const status = searchParams.get("status") ?? "";

  const db = await readDb();
  let meetings = [...db.meetings];

  if (search) {
    meetings = meetings.filter(
      (m) =>
        m.title.toLowerCase().includes(search) ||
        m.notes.toLowerCase().includes(search) ||
        m.attendees.some((a) => a.toLowerCase().includes(search)),
    );
  }
  if (tag) {
    meetings = meetings.filter((m) => m.tags.some((t) => t.toLowerCase() === tag));
  }
  if (status === "scheduled" || status === "completed") {
    meetings = meetings.filter((m) => m.status === status);
  }

  meetings.sort((a, b) => +new Date(b.date) - +new Date(a.date));
  return NextResponse.json({ meetings });
}

/**
 * POST /api/meetings
 * Validates that title and date are present; returns 400 with per-field
 * errors otherwise. Creates the meeting and returns it with status 201.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const errors: Record<string, string> = {};
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const date = typeof body.date === "string" ? body.date : "";
  if (!title) errors.title = "Title is required.";
  if (!date) errors.date = "Date is required.";
  else if (Number.isNaN(Date.parse(date))) errors.date = "Date must be a valid date/time.";
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  const meeting: Meeting = {
    id: newId("m"),
    title,
    date: new Date(date).toISOString(),
    durationMins:
      typeof body.durationMins === "number" && body.durationMins > 0 ? body.durationMins : 30,
    attendees: Array.isArray(body.attendees)
      ? body.attendees.filter((a): a is string => typeof a === "string" && a.trim() !== "").map((a) => a.trim())
      : [],
    tags: Array.isArray(body.tags)
      ? body.tags.filter((t): t is string => typeof t === "string" && t.trim() !== "").map((t) => t.trim().toLowerCase())
      : [],
    notes: typeof body.notes === "string" ? body.notes : "",
    summary: null,
    status: body.status === "completed" ? "completed" : "scheduled",
    createdAt: new Date().toISOString(),
  };

  const db = await readDb();
  db.meetings.push(meeting);
  await writeDb(db);
  return NextResponse.json({ meeting }, { status: 201 });
}
