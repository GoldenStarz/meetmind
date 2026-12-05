import { NextRequest, NextResponse } from "next/server";
import { newId, readDb, writeDb } from "@/lib/store";
import { extractActionItems } from "@/lib/ai";
import type { ActionItem } from "@/lib/types";


/**
 * POST /api/ai/extract  { meetingId }
 * Extracts action items from the meeting's notes (Gemini when a key is
 * configured, otherwise the built-in fallback), SAVES the new ones as
 * ActionItems on the meeting (skipping ones that already exist), and
 * returns them together with the aiMode that produced them.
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
      { error: "This meeting has no notes to extract action items from yet. Add notes first." },
      { status: 400 },
    );
  }

  const { items, aiMode } = await extractActionItems(meeting.title, meeting.notes, meeting.attendees);

  // Skip items whose text already exists on this meeting (avoids duplicates
  // when extraction is run more than once).
  const existing = new Set(
    db.actions.filter((a) => a.meetingId === meeting.id).map((a) => a.text.toLowerCase()),
  );
  const created: ActionItem[] = [];
  for (const item of items) {
    if (existing.has(item.text.toLowerCase())) continue;
    const action: ActionItem = {
      id: newId("a"),
      meetingId: meeting.id,
      text: item.text,
      owner: item.owner,
      dueDate: item.dueDate,
      done: false,
      createdAt: new Date().toISOString(),
    };
    db.actions.push(action);
    created.push(action);
  }
  await writeDb(db);

  return NextResponse.json({ actions: created, aiMode });
}
