import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";


type Params = { params: Promise<{ id: string }> };

/** PATCH /api/actions/[id] — toggle `done` or edit text / owner / dueDate. */
export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const db = await readDb();
  const item = db.actions.find((a) => a.id === id);
  if (!item) {
    return NextResponse.json({ error: "Action item not found." }, { status: 404 });
  }

  if (typeof body.done === "boolean") item.done = body.done;
  if (typeof body.text === "string" && body.text.trim()) item.text = body.text.trim();
  if (typeof body.owner === "string" && body.owner.trim()) item.owner = body.owner.trim();
  if (typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)) {
    item.dueDate = body.dueDate;
  } else if (body.dueDate === null) {
    item.dueDate = null;
  }

  await writeDb(db);
  return NextResponse.json({ action: item });
}

/** DELETE /api/actions/[id] — remove one action item. */
export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const db = await readDb();
  const index = db.actions.findIndex((a) => a.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Action item not found." }, { status: 404 });
  }
  db.actions.splice(index, 1);
  await writeDb(db);
  return NextResponse.json({ deleted: true });
}
