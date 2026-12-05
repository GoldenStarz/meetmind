"use client";

import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import MeetingForm from "@/components/MeetingForm";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import type { MeetingInput } from "@/lib/types";

/** Page wrapper: the content reads the route param with useParams(),
 *  so it streams in inside a Suspense boundary. */
export default function EditMeetingPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading meeting…" />}>
      <EditMeetingContent />
    </Suspense>
  );
}

/** Edit-meeting form — the same MeetingForm used for creating, pre-filled. */
function EditMeetingContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { meetings, loading, error, refresh, updateMeeting } = useApp();

  if (loading) return <LoadingSpinner label="Loading meeting…" />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;

  const meeting = meetings.find((m) => m.id === id);
  if (!meeting) {
    return <ErrorState message="This meeting could not be found. It may have been deleted." />;
  }

  async function handleSubmit(values: MeetingInput) {
    await updateMeeting(id, values);
    router.push(`/meetings/${id}`);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Edit meeting</h1>
      <p className="mt-1 text-sm text-slate-500">Update the details for “{meeting.title}”.</p>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <MeetingForm initial={meeting} onSubmit={handleSubmit} submitLabel="Save changes" />
      </div>
    </div>
  );
}
