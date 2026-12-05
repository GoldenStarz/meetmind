"use client";

import { useState, type FormEvent } from "react";
import Button from "./Button";
import { ApiError } from "@/context/AppContext";
import type { Meeting, MeetingInput, MeetingStatus } from "@/lib/types";

interface MeetingFormProps {
  /** Existing meeting when editing; omit when creating. */
  initial?: Meeting;
  onSubmit: (values: MeetingInput) => Promise<void>;
  submitLabel: string;
}

/** Converts an ISO datetime into the value a datetime-local input expects. */
function toLocalInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200";
const errorInputClass = "border-red-400 focus:border-red-500 focus:ring-red-200";

/**
 * Controlled create/edit meeting form.
 * Every field is kept in React state, validation runs on submit
 * (title and date are required) and inline errors are shown under the
 * fields — including field errors returned by the API.
 */
export default function MeetingForm({ initial, onSubmit, submitLabel }: MeetingFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [date, setDate] = useState(initial ? toLocalInputValue(initial.date) : "");
  const [durationMins, setDurationMins] = useState(String(initial?.durationMins ?? 30));
  const [attendees, setAttendees] = useState((initial?.attendees ?? []).join(", "));
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [status, setStatus] = useState<MeetingStatus>(initial?.status ?? "scheduled");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // Client-side validation (mirrors the API rules).
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = "Title is required.";
    if (!date) nextErrors.date = "Date is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const values: MeetingInput = {
      title: title.trim(),
      date: new Date(date).toISOString(),
      durationMins: Math.max(1, Number(durationMins) || 30),
      attendees: attendees.split(",").map((a) => a.trim()).filter(Boolean),
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      status,
      notes,
    };

    setSubmitting(true);
    setFormError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setErrors(err.fieldErrors);
      } else {
        setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700">
          Meeting title *
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Weekly sprint review"
          className={`${inputClass} ${errors.title ? errorInputClass : ""}`}
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="mb-1 block text-sm font-medium text-slate-700">
            Date &amp; time *
          </label>
          <input
            id="date"
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`${inputClass} ${errors.date ? errorInputClass : ""}`}
          />
          {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
        </div>
        <div>
          <label htmlFor="duration" className="mb-1 block text-sm font-medium text-slate-700">
            Duration (minutes)
          </label>
          <input
            id="duration"
            type="number"
            min={1}
            value={durationMins}
            onChange={(e) => setDurationMins(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="attendees" className="mb-1 block text-sm font-medium text-slate-700">
            Attendees (comma separated)
          </label>
          <input
            id="attendees"
            type="text"
            value={attendees}
            onChange={(e) => setAttendees(e.target.value)}
            placeholder="Priya Sharma, Rohan Kapoor"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="tags" className="mb-1 block text-sm font-medium text-slate-700">
            Tags (comma separated)
          </label>
          <input
            id="tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="product, weekly"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="status" className="mb-1 block text-sm font-medium text-slate-700">
          Status
        </label>
        <select
          id="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as MeetingStatus)}
          className={inputClass}
        >
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div>
        <label htmlFor="notes" className="mb-1 block text-sm font-medium text-slate-700">
          Notes
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={8}
          placeholder="Paste or type the meeting notes / transcript here. Mention decisions and who volunteered for what — the AI uses this to build the summary and action items."
          className={inputClass}
        />
      </div>

      {formError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {formError}
        </p>
      )}

      <Button type="submit" loading={submitting}>
        {submitLabel}
      </Button>
    </form>
  );
}
