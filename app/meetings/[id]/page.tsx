"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import ActionItemRow from "@/components/ActionItemRow";
import SummaryPanel from "@/components/SummaryPanel";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import { formatDate } from "@/components/MeetingCard";

/** Page wrapper: the content reads the route param with useParams(),
 *  so it streams in inside a Suspense boundary. */
export default function MeetingDetailPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading meeting…" />}>
      <MeetingDetailContent />
    </Suspense>
  );
}

interface NotesEditorProps {
  initialNotes: string;
  onSave: (notes: string) => Promise<void>;
}

/**
 * Notes editor with its own draft state. The parent renders it with
 * key={meeting.id}, so switching meetings remounts it with the new
 * meeting's notes — no effect-based state syncing needed.
 */
function NotesEditor({ initialNotes, onSave }: NotesEditorProps) {
  const [draft, setDraft] = useState(initialNotes);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(draft);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">📝 Notes</h2>
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={10}
        placeholder="Paste or type the meeting notes / transcript here…"
        className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
      />
      <div className="mt-3 flex items-center gap-3">
        <Button onClick={handleSave} loading={saving}>
          Save notes
        </Button>
        {saved && <span className="text-sm text-emerald-600">Saved ✓</span>}
      </div>
    </section>
  );
}

/**
 * Meeting detail: info, notes editor, the AI panel
 * (summary + action-item extraction) and the action-item checklist.
 */
function MeetingDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const {
    meetings,
    actions,
    loading,
    error,
    refresh,
    updateMeeting,
    deleteMeeting,
    createAction,
    generateSummary,
    extractActions,
  } = useApp();

  const meeting = meetings.find((m) => m.id === id);
  const meetingActions = actions.filter((a) => a.meetingId === id);

  // AI panel state.
  const [aiBusy, setAiBusy] = useState<"summarize" | "extract" | null>(null);
  const [summaryAiMode, setSummaryAiMode] = useState<string | null>(null);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Delete confirmation + add-action form state.
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [newText, setNewText] = useState("");
  const [newOwner, setNewOwner] = useState("");
  const [newDueDate, setNewDueDate] = useState("");

  if (loading) return <LoadingSpinner label="Loading meeting…" />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;
  if (!meeting) {
    return (
      <ErrorState
        message="This meeting could not be found. It may have been deleted."
        onRetry={() => router.push("/meetings")}
      />
    );
  }

  async function handleSummarize() {
    setAiBusy("summarize");
    setAiError(null);
    setAiMessage(null);
    try {
      const result = await generateSummary(meeting!.id);
      setSummaryAiMode(result.aiMode);
      setAiMessage("Summary generated and saved.");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Could not generate the summary.");
    } finally {
      setAiBusy(null);
    }
  }

  async function handleExtract() {
    setAiBusy("extract");
    setAiError(null);
    setAiMessage(null);
    try {
      const result = await extractActions(meeting!.id);
      setAiMessage(
        result.actions.length > 0
          ? `Extracted ${result.actions.length} new action item${result.actions.length === 1 ? "" : "s"} from the notes.`
          : "No new action items found in the notes (anything extracted earlier is already listed).",
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Could not extract action items.");
    } finally {
      setAiBusy(null);
    }
  }

  async function handleAddAction(e: FormEvent) {
    e.preventDefault();
    if (!newText.trim()) return;
    await createAction(meeting!.id, {
      text: newText.trim(),
      owner: newOwner.trim() || "Unassigned",
      dueDate: newDueDate || null,
    });
    setNewText("");
    setNewOwner("");
    setNewDueDate("");
  }

  async function handleDelete() {
    await deleteMeeting(meeting!.id);
    router.push("/meetings");
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/meetings" className="text-sm font-medium text-violet-600 hover:underline">
            ← All meetings
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{meeting.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            🗓️ {formatDate(meeting.date)} · ⏱️ {meeting.durationMins} mins
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/meetings/${meeting.id}/edit`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Edit
          </Link>
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>
            Delete
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge color={meeting.status === "completed" ? "green" : "amber"}>{meeting.status}</Badge>
        {meeting.tags.map((tag) => (
          <Badge key={tag} color="violet">
            {tag}
          </Badge>
        ))}
      </div>

      <p className="text-sm text-slate-600">
        👥 <span className="font-medium">Attendees:</span>{" "}
        {meeting.attendees.length > 0 ? meeting.attendees.join(", ") : "None listed"}
      </p>

      {/* Notes editor (remounts per meeting via key) */}
      <NotesEditor
        key={meeting.id}
        initialNotes={meeting.notes}
        onSave={(notes) => updateMeeting(meeting.id, { notes }).then(() => undefined)}
      />

      {/* AI panel */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={handleSummarize} loading={aiBusy === "summarize"} disabled={aiBusy !== null}>
            ✨ Generate AI Summary
          </Button>
          <Button
            variant="secondary"
            onClick={handleExtract}
            loading={aiBusy === "extract"}
            disabled={aiBusy !== null}
          >
            🎯 Extract Action Items
          </Button>
        </div>
        {aiMessage && <p className="text-sm text-emerald-600">{aiMessage}</p>}
        {aiError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{aiError}</p>
        )}
        {meeting.summary ? (
          <SummaryPanel summary={meeting.summary} aiMode={summaryAiMode} />
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-6 text-center text-sm text-slate-500">
            No AI summary yet. Add notes above, save them, then click “Generate AI Summary”.
          </p>
        )}
      </section>

      {/* Action items */}
      <section>
        <h2 className="mb-3 text-xl font-semibold text-slate-900">
          Action items{" "}
          <span className="text-base font-normal text-slate-400">
            ({meetingActions.filter((a) => !a.done).length} open)
          </span>
        </h2>

        <form
          onSubmit={handleAddAction}
          className="mb-4 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_180px_150px_auto]"
        >
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="New action item…"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
          />
          <input
            type="text"
            value={newOwner}
            onChange={(e) => setNewOwner(e.target.value)}
            placeholder="Owner"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
          />
          <input
            type="date"
            value={newDueDate}
            onChange={(e) => setNewDueDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            aria-label="Due date"
          />
          <Button type="submit">Add</Button>
        </form>

        {meetingActions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-500">
            No action items yet — add one above, or use “Extract Action Items” to pull them from the notes automatically.
          </p>
        ) : (
          <ul className="space-y-2">
            {meetingActions.map((action) => (
              <ActionItemRow key={action.id} action={action} />
            ))}
          </ul>
        )}
      </section>

      {/* Delete confirmation */}
      <Modal open={confirmDelete} title="Delete this meeting?" onClose={() => setConfirmDelete(false)}>
        <p className="text-sm text-slate-600">
          “{meeting.title}” and all of its action items will be permanently deleted. This cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete meeting
          </Button>
        </div>
      </Modal>
    </div>
  );
}
