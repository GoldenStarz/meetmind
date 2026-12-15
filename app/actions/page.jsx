"use client";
import { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import ActionItemRow from "@/components/ActionItemRow";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import { compareActionItems, isOverdue } from "@/lib/actionItems";
const selectClass = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200";
/**
 * Global action-items page: every follow-up across all meetings,
 * filterable by completion status and by owner.
 */
export default function ActionsPage() {
    const { meetings, actions, loading, error, refresh } = useApp();
    const [statusFilter, setStatusFilter] = useState("all");
    const [ownerFilter, setOwnerFilter] = useState("all");
    const owners = useMemo(() => [...new Set(actions.map((a) => a.owner))].sort(), [actions]);
    const meetingTitle = (meetingId) => meetings.find((m) => m.id === meetingId)?.title ?? "Deleted meeting";
    if (loading)
        return <LoadingSpinner label="Loading action items…"/>;
    if (error)
        return <ErrorState message={error} onRetry={refresh}/>;
    const filtered = actions.filter((a) => {
        const matchesStatus = statusFilter === "all" ||
            (statusFilter === "done" ? a.done : statusFilter === "overdue" ? isOverdue(a) : !a.done);
        const matchesOwner = ownerFilter === "all" || a.owner === ownerFilter;
        return matchesStatus && matchesOwner;
    }).sort(compareActionItems);
    const openCount = actions.filter((a) => !a.done).length;
    const overdueCount = actions.filter((a) => isOverdue(a)).length;
    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Action items</h1>
        <p className="mt-1 text-sm text-slate-500">
          {openCount} open{overdueCount > 0 && <> · <span className="font-semibold text-red-600">{overdueCount} overdue</span></>} · {actions.length - openCount} done · {actions.length} total across all meetings
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass} aria-label="Filter by status">
          <option value="all">All items</option>
          <option value="open">Open only</option>
          <option value="overdue">Overdue only</option>
          <option value="done">Done only</option>
        </select>
        <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className={selectClass} aria-label="Filter by owner">
          <option value="all">All owners</option>
          {owners.map((owner) => (<option key={owner} value={owner}>
              {owner}
            </option>))}
        </select>
      </div>

      {filtered.length === 0 ? (<p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">
          No action items match these filters. 🎉
        </p>) : (<ul className="space-y-2">
          {filtered.map((action) => (<ActionItemRow key={action.id} action={action} meetingTitle={meetingTitle(action.meetingId)}/>))}
        </ul>)}
    </div>);
}
