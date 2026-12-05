import { NextRequest, NextResponse } from "next/server";
import { newId, readDb, writeDb } from "@/lib/store";
import type { ActionItem } from "@/lib/types";


type Params = { params: Promise<{ id: string }> };

/** GET /api/meetings/[id]/actions — action items belonging to one meeting. */
export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const db = await readDb();
  if (!db.meetings.some((m) => m.id === id)) {
    return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
  }
  const actions = db.actions
    .filter((a) => a.meetingId === id)
    .sort((a, b) => Number(a.done) - Number(b.done) || +new Date(a.createdAt) - +new Date(b.createdAt));
  return NextResponse.json({ actions });
}

/** POST /api/meetings/[id]/actions — add an action item to a meeting. */
export async function POST(request: NextRequest, { params }: Params) {
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) {
    return NextResponse.json({ errors: { text: "Action item text is required." } }, { status: 400 });
  }

  const db = await readDb();
  if (!db.meetings.some((m) => m.id === id)) {
    return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
  }

  const item: ActionItem = {
    id: newId("a"),
    meetingId: id,
    text,
    owner: typeof body.owner === "string" && body.owner.trim() ? body.owner.trim() : "Unassigned",
    dueDate:
      typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) ? body.dueDate : null,
    done: false,
    createdAt: new Date().toISOString(),
  };
  db.actions.push(item);
  await writeDb(db);
  return NextResponse.json({ action: item }, { status: 201 });
}
