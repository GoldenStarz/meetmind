import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";
/** GET /api/meetings/[id] — one meeting, 404 when it does not exist. */
export async function GET(_request, { params }) {
    const { id } = await params;
    const db = await readDb();
    const meeting = db.meetings.find((m) => m.id === id);
    if (!meeting) {
        return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
    }
    return NextResponse.json({ meeting });
}
/** PATCH /api/meetings/[id] — partial update of any meeting field. */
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
    const meeting = db.meetings.find((m) => m.id === id);
    if (!meeting) {
        return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
    }
    if (typeof body.title === "string") {
        if (!body.title.trim()) {
            return NextResponse.json({ errors: { title: "Title cannot be empty." } }, { status: 400 });
        }
        meeting.title = body.title.trim();
    }
    if (typeof body.date === "string") {
        if (Number.isNaN(Date.parse(body.date))) {
            return NextResponse.json({ errors: { date: "Date must be a valid date/time." } }, { status: 400 });
        }
        meeting.date = new Date(body.date).toISOString();
    }
    if (typeof body.durationMins === "number" && body.durationMins > 0) {
        meeting.durationMins = body.durationMins;
    }
    if (Array.isArray(body.attendees)) {
        meeting.attendees = body.attendees
            .filter((a) => typeof a === "string" && a.trim() !== "")
            .map((a) => a.trim());
    }
    if (Array.isArray(body.tags)) {
        meeting.tags = body.tags
            .filter((t) => typeof t === "string" && t.trim() !== "")
            .map((t) => t.trim().toLowerCase());
    }
    if (typeof body.notes === "string")
        meeting.notes = body.notes;
    if (typeof body.summary === "string" || body.summary === null)
        meeting.summary = body.summary;
    if (body.status === "scheduled" || body.status === "completed")
        meeting.status = body.status;
    await writeDb(db);
    return NextResponse.json({ meeting });
}
/** DELETE /api/meetings/[id] — removes the meeting and its action items. */
export async function DELETE(_request, { params }) {
    const { id } = await params;
    const db = await readDb();
    const index = db.meetings.findIndex((m) => m.id === id);
    if (index === -1) {
        return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
    }
    db.meetings.splice(index, 1);
    db.actions = db.actions.filter((a) => a.meetingId !== id);
    await writeDb(db);
    return NextResponse.json({ deleted: true });
}
