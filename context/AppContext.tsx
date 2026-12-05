"use client";

/**
 * Global application state for MeetMind, built with the React Context API.
 *
 * The AppProvider fetches meetings and action items from the REST API once
 * and exposes them — plus search/filter state and CRUD helper functions —
 * to every page through the useApp() hook, so components never need to
 * pass this data down through layers of props (no prop drilling).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ActionItem, Meeting, MeetingInput } from "@/lib/types";

export class ApiError extends Error {
  fieldErrors?: Record<string, string>;
  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.fieldErrors = fieldErrors;
  }
}

/** Small fetch wrapper that surfaces API error bodies as ApiError. */
async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new ApiError(
      typeof data.error === "string" ? data.error : `Request failed (${res.status})`,
      data.errors as Record<string, string> | undefined,
    );
  }
  return data as T;
}

interface AppContextValue {
  meetings: Meeting[];
  actions: ActionItem[];
  loading: boolean;
  error: string | null;
  // Shared search / filter state (used by the Meetings page)
  search: string;
  setSearch: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  tagFilter: string;
  setTagFilter: (value: string) => void;
  allTags: string[];
  // Data helpers
  refresh: () => Promise<void>;
  createMeeting: (input: MeetingInput) => Promise<Meeting>;
  updateMeeting: (id: string, patch: Partial<Meeting>) => Promise<Meeting>;
  deleteMeeting: (id: string) => Promise<void>;
  createAction: (
    meetingId: string,
    data: { text: string; owner?: string; dueDate?: string | null },
  ) => Promise<ActionItem>;
  updateAction: (id: string, patch: Partial<ActionItem>) => Promise<ActionItem>;
  deleteAction: (id: string) => Promise<void>;
  generateSummary: (meetingId: string) => Promise<{ summary: string; aiMode: string }>;
  extractActions: (meetingId: string) => Promise<{ actions: ActionItem[]; aiMode: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");

  const refresh = useCallback(async () => {
    // All state updates happen after the awaits, so calling refresh()
    // from the effect below never sets state synchronously during render.
    try {
      const [m, a] = await Promise.all([
        api<{ meetings: Meeting[] }>("/api/meetings"),
        api<{ actions: ActionItem[] }>("/api/actions"),
      ]);
      setError(null);
      setMeetings(m.meetings);
      setActions(a.actions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load on mount. State is only ever set inside promise
  // callbacks (the pattern React recommends for syncing with external
  // systems), and the cleanup flag ignores results after unmount.
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api<{ meetings: Meeting[] }>("/api/meetings"),
      api<{ actions: ActionItem[] }>("/api/actions"),
    ])
      .then(([m, a]) => {
        if (cancelled) return;
        setError(null);
        setMeetings(m.meetings);
        setActions(a.actions);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load data.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const createMeeting = useCallback(
    async (input: MeetingInput) => {
      const { meeting } = await api<{ meeting: Meeting }>("/api/meetings", {
        method: "POST",
        body: JSON.stringify(input),
      });
      await refresh();
      return meeting;
    },
    [refresh],
  );

  const updateMeeting = useCallback(
    async (id: string, patch: Partial<Meeting>) => {
      const { meeting } = await api<{ meeting: Meeting }>(`/api/meetings/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      setMeetings((prev) => prev.map((m) => (m.id === id ? meeting : m)));
      return meeting;
    },
    [],
  );

  const deleteMeeting = useCallback(async (id: string) => {
    await api(`/api/meetings/${id}`, { method: "DELETE" });
    setMeetings((prev) => prev.filter((m) => m.id !== id));
    setActions((prev) => prev.filter((a) => a.meetingId !== id));
  }, []);

  const createAction = useCallback(
    async (meetingId: string, data: { text: string; owner?: string; dueDate?: string | null }) => {
      const { action } = await api<{ action: ActionItem }>(`/api/meetings/${meetingId}/actions`, {
        method: "POST",
        body: JSON.stringify(data),
      });
      setActions((prev) => [...prev, action]);
      return action;
    },
    [],
  );

  const updateAction = useCallback(async (id: string, patch: Partial<ActionItem>) => {
    const { action } = await api<{ action: ActionItem }>(`/api/actions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    setActions((prev) => prev.map((a) => (a.id === id ? action : a)));
    return action;
  }, []);

  const deleteAction = useCallback(async (id: string) => {
    await api(`/api/actions/${id}`, { method: "DELETE" });
    setActions((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const generateSummary = useCallback(
    async (meetingId: string) => {
      const result = await api<{ summary: string; aiMode: string; meeting: Meeting }>(
        "/api/ai/summarize",
        { method: "POST", body: JSON.stringify({ meetingId }) },
      );
      setMeetings((prev) => prev.map((m) => (m.id === meetingId ? result.meeting : m)));
      return result;
    },
    [],
  );

  const extractActions = useCallback(async (meetingId: string) => {
    const result = await api<{ actions: ActionItem[]; aiMode: string }>("/api/ai/extract", {
      method: "POST",
      body: JSON.stringify({ meetingId }),
    });
    if (result.actions.length > 0) {
      setActions((prev) => [...prev, ...result.actions]);
    }
    return result;
  }, []);

  const allTags = useMemo(
    () => [...new Set(meetings.flatMap((m) => m.tags))].sort(),
    [meetings],
  );

  const value: AppContextValue = {
    meetings,
    actions,
    loading,
    error,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    tagFilter,
    setTagFilter,
    allTags,
    refresh,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    createAction,
    updateAction,
    deleteAction,
    generateSummary,
    extractActions,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** Hook used by pages/components to consume the global app state. */
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>.");
  return ctx;
}
