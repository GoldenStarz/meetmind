import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";
import { isValidDateOnly } from "@/lib/validation";
/** PATCH /api/actions/[id] — toggle `done` or edit text / owner / dueDate. */
export async function PATCH(request, { params }) {
    const { id } = await params;
    let body;
    try {
        body = await request.json();
    }
    catch {
        return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    const db = await readDb();
    const item = db.actions.find((a) => a.id === id);
    if (!item) {
        return NextResponse.json({ error: "Action item not found." }, { status: 404 });
    }
    const errors = {};
    if (typeof body.text === "string" && !body.text.trim())
        errors.text = "Action item text cannot be empty.";
    if (typeof body.owner === "string" && !body.owner.trim())
        errors.owner = "Owner cannot be empty.";
    if (body.dueDate != null && !isValidDateOnly(body.dueDate))
        errors.dueDate = "Due date must be a real date in yyyy-mm-dd form.";
    if (Object.keys(errors).length > 0) {
        return NextResponse.json({ errors }, { status: 400 });
    }
    if (typeof body.done === "boolean")
        item.done = body.done;
    if (typeof body.text === "string")
        item.text = body.text.trim();
    if (typeof body.owner === "string")
        item.owner = body.owner.trim();
    if (isValidDateOnly(body.dueDate)) {
        item.dueDate = body.dueDate;
    }
    else if (body.dueDate === null) {
        item.dueDate = null;
    }
    await writeDb(db);
    return NextResponse.json({ action: item });
}
/** DELETE /api/actions/[id] — remove one action item. */
export async function DELETE(_request, { params }) {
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
