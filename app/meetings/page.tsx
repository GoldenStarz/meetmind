"use client";

import Link from "next/link";
import { useApp } from "@/context/AppContext";
import MeetingCard from "@/components/MeetingCard";
import SearchBar from "@/components/SearchBar";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";

const selectClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200";

/**
 * All meetings, with search + tag + status filters.
 * The filter state lives in the global Context (useApp), so it is shared
 * state rather than props passed down the tree.
 */
export default function MeetingsPage() {
  const {
    meetings,
    actions,
    loading,
    error,
    refresh,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    tagFilter,
    setTagFilter,
    allTags,
  } = useApp();

  if (loading) return <LoadingSpinner label="Loading meetings…" />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;

  const query = search.trim().toLowerCase();
  const filtered = meetings.filter((m) => {
    const matchesSearch =
      !query ||
      m.title.toLowerCase().includes(query) ||
      m.notes.toLowerCase().includes(query) ||
      m.attendees.some((a) => a.toLowerCase().includes(query));
    const matchesStatus = statusFilter === "all" || m.status === statusFilter;
    const matchesTag = tagFilter === "all" || m.tags.includes(tagFilter);
    return matchesSearch && matchesStatus && matchesTag;
  });

  const openCountFor = (meetingId: string) =>
    actions.filter((a) => a.meetingId === meetingId && !a.done).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Meetings</h1>
        <Link
          href="/meetings/new"
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
        >
          + New Meeting
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by title, attendee or note text…" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass} aria-label="Filter by status">
          <option value="all">All statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
        </select>
        <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} className={selectClass} aria-label="Filter by tag">
          <option value="all">All tags</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-3xl" aria-hidden>🗒️</p>
          <p className="mt-2 font-medium text-slate-700">No meetings match your filters</p>
          <p className="mt-1 text-sm text-slate-500">
            Try a different search, or{" "}
            <Link href="/meetings/new" className="font-medium text-violet-600 hover:underline">
              create a new meeting
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} openActions={openCountFor(meeting.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
