"use client";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import StatCard from "@/components/StatCard";
import MeetingCard from "@/components/MeetingCard";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import { isOverdue } from "@/lib/actionItems";
/** Start/end of the current week (Monday–Sunday) for the "this week" stat. */
function currentWeekRange() {
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(now.getDate() - ((now.getDay() + 6) % 7)); // back to Monday
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return { start, end };
}
/** Dashboard: headline statistics, recent meetings and what's coming up. */
export default function DashboardPage() {
    const { meetings, actions, loading, error, refresh } = useApp();
    if (loading)
        return <LoadingSpinner label="Loading your meetings…"/>;
    if (error)
        return <ErrorState message={error} onRetry={refresh}/>;
    const { start, end } = currentWeekRange();
    const thisWeek = meetings.filter((m) => {
        const d = new Date(m.date);
        return d >= start && d < end;
    }).length;
    const openActions = actions.filter((a) => !a.done);
    const overdueCount = actions.filter((a) => isOverdue(a)).length;
    const donePct = actions.length === 0 ? 0 : Math.round((actions.filter((a) => a.done).length / actions.length) * 100);
    const recent = meetings
        .filter((m) => m.status === "completed")
        .sort((a, b) => +new Date(b.date) - +new Date(a.date))
        .slice(0, 4);
    const upcoming = meetings
        .filter((m) => m.status === "scheduled")
        .sort((a, b) => +new Date(a.date) - +new Date(b.date))
        .slice(0, 4);
    const openCountFor = (meetingId) => actions.filter((a) => a.meetingId === meetingId && !a.done).length;
    return (<div className="space-y-10">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Good to see you 👋
        </h1>
        <p className="mt-1 text-slate-500">
          MeetMind keeps your meeting notes, AI summaries and follow-ups in one place.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total meetings" value={meetings.length} icon="🗂️"/>
        <StatCard label="Meetings this week" value={thisWeek} icon="🗓️"/>
        <StatCard label="Open action items" value={openActions.length} icon="✅" hint={overdueCount > 0 ? `⚠️ ${overdueCount} overdue` : "None overdue"}/>
        <StatCard label="Action items done" value={`${donePct}%`} icon="📈" hint={`${actions.length - openActions.length} of ${actions.length} completed`}/>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Recent meetings</h2>
          <Link href="/meetings" className="text-sm font-medium text-violet-600 hover:underline">
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (<p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-500">
            No completed meetings yet.{" "}
            <Link href="/meetings/new" className="font-medium text-violet-600 hover:underline">
              Add your first meeting
            </Link>
            .
          </p>) : (<div className="grid gap-4 sm:grid-cols-2">
            {recent.map((meeting) => (<MeetingCard key={meeting.id} meeting={meeting} openActions={openCountFor(meeting.id)}/>))}
          </div>)}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold text-slate-900">Upcoming meetings</h2>
        {upcoming.length === 0 ? (<p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-500">
            Nothing scheduled. Enjoy the quiet!
          </p>) : (<div className="grid gap-4 sm:grid-cols-2">
            {upcoming.map((meeting) => (<MeetingCard key={meeting.id} meeting={meeting} openActions={openCountFor(meeting.id)}/>))}
          </div>)}
      </section>
    </div>);
}
