"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import MeetingForm from "@/components/MeetingForm";
import type { MeetingInput } from "@/lib/types";

/** Create-meeting page — reuses the shared MeetingForm component. */
export default function NewMeetingPage() {
  const router = useRouter();
  const { createMeeting } = useApp();

  async function handleSubmit(values: MeetingInput) {
    const meeting = await createMeeting(values);
    router.push(`/meetings/${meeting.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">New meeting</h1>
      <p className="mt-1 text-sm text-slate-500">
        Add the meeting details now; you can paste the notes during or after the meeting and let the AI do the rest.
      </p>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <MeetingForm onSubmit={handleSubmit} submitLabel="Create meeting" />
      </div>
    </div>
  );
}
