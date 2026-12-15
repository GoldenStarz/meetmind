const COLORS = {
    violet: "bg-violet-100 text-violet-700",
    green: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
    slate: "bg-slate-100 text-slate-600",
    red: "bg-red-100 text-red-700",
};
/** Small pill label used for tags and statuses. */
export default function Badge({ children, color = "slate" }) {
    return (<span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${COLORS[color]}`}>
      {children}
    </span>);
}
