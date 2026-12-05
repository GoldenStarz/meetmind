"use client";

import { useApp } from "@/context/AppContext";
import type { ActionItem } from "@/lib/types";

interface ActionItemRowProps {
  action: ActionItem;
  /** Optional meeting title, shown on the global Action Items page. */
  meetingTitle?: string;
}

/**
 * One action item with a checkbox (toggle done) and a delete button.
 * Reads its handlers from the global context — no props drilling.
 */
export default function ActionItemRow({ action, meetingTitle }: ActionItemRowProps) {
  const { updateAction, deleteAction } = useApp();

  return (
    <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
      <input
        type="checkbox"
        checked={action.done}
        onChange={(e) => updateAction(action.id, { done: e.target.checked })}
        className="mt-1 h-4 w-4 shrink-0 accent-violet-600"
        aria-label={`Mark "${action.text}" as done`}
      />
      <div className="min-w-0 flex-1">
        <p className={`text-sm ${action.done ? "text-slate-400 line-through" : "text-slate-800"}`}>
          {action.text}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          👤 {action.owner}
          {action.dueDate && <> · 📅 due {action.dueDate}</>}
          {meetingTitle && <> · from “{meetingTitle}”</>}
        </p>
      </div>
      <button
        onClick={() => deleteAction(action.id)}
        className="shrink-0 rounded-md px-2 py-1 text-sm text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
        aria-label={`Delete "${action.text}"`}
      >
        🗑️
      </button>
    </li>
  );
}
