import Link from "next/link";
import Badge from "./Badge";
import type { Meeting } from "@/lib/types";

interface MeetingCardProps {
  meeting: Meeting;
  openActions?: number;
}

/** Formats an ISO datetime for display, e.g. "Mon 1 Dec, 10:00 am". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Card summarising one meeting; links through to the detail page. */
export default function MeetingCard({ meeting, openActions }: MeetingCardProps) {
  const { title, date, durationMins, attendees, tags, status } = meeting;
  return (
    <Link
      href={`/meetings/${meeting.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-300 hover:shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <Badge color={status === "completed" ? "green" : "amber"}>{status}</Badge>
      </div>
      <p className="mt-2 text-sm text-slate-500">
        🗓️ {formatDate(date)} · ⏱️ {durationMins} mins
      </p>
      <p className="mt-1 text-sm text-slate-500">
        👥 {attendees.length > 0 ? attendees.join(", ") : "No attendees listed"}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {tags.map((tag) => (
          <Badge key={tag} color="violet">
            {tag}
          </Badge>
        ))}
        {typeof openActions === "number" && openActions > 0 && (
          <span className="ml-auto text-xs font-medium text-slate-500">
            {openActions} open action{openActions === 1 ? "" : "s"}
          </span>
        )}
      </div>
    </Link>
  );
}
