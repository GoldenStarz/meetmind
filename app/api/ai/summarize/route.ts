import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";
import { summarizeNotes } from "@/lib/ai";


/**
 * POST /api/ai/summarize  { meetingId }
 * Generates a summary of the meeting's notes (Gemini when a key is
 * configured, otherwise the built-in fallback), SAVES it on the meeting,
 * and returns it together with the aiMode that produced it.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const meetingId = typeof body.meetingId === "string" ? body.meetingId : "";
  const db = await readDb();
  const meeting = db.meetings.find((m) => m.id === meetingId);
  if (!meeting) {
    return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
  }
  if (!meeting.notes.trim()) {
    return NextResponse.json(
      { error: "This meeting has no notes to summarise yet. Add notes first." },
      { status: 400 },
    );
  }

  const { summary, aiMode } = await summarizeNotes(meeting.title, meeting.notes);
  meeting.summary = summary;
  await writeDb(db);
  return NextResponse.json({ summary, aiMode, meeting });
}
