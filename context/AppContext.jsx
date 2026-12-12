"use client";
/**
 * Global application state for MeetMind, built with the React Context API.
 *
 * The AppProvider fetches meetings and action items from the REST API once
 * and exposes them — plus search/filter state and CRUD helper functions —
 * to every page through the useApp() hook, so components never need to
 * pass this data down through layers of props (no prop drilling).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, } from "react";
export class ApiError extends Error {
    fieldErrors;
    constructor(message, fieldErrors) {
        super(message);
        this.fieldErrors = fieldErrors;
    }
}
/** Small fetch wrapper that surfaces API error bodies as ApiError. */
async function api(path, options) {
    const res = await fetch(path, {
        ...options,
        headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
    });
    const data = (await res.json().catch(() => ({})));
    if (!res.ok) {
        throw new ApiError(typeof data.error === "string" ? data.error : `Request failed (${res.status})`, data.errors);
    }
    return data;
}
const AppContext = createContext(null);
export function AppProvider({ children }) {
    const [meetings, setMeetings] = useState([]);
    const [actions, setActions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [tagFilter, setTagFilter] = useState("all");
    const refresh = useCallback(async () => {
        // All state updates happen after the awaits, so calling refresh()
        // from the effect below never sets state synchronously during render.
        try {
            const [m, a] = await Promise.all([
                api("/api/meetings"),
                api("/api/actions"),
            ]);
            setError(null);
            setMeetings(m.meetings);
            setActions(a.actions);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load data.");
        }
        finally {
            setLoading(false);
        }
    }, []);
    // Initial load on mount. State is only ever set inside promise
    // callbacks (the pattern React recommends for syncing with external
    // systems), and the cleanup flag ignores results after unmount.
    useEffect(() => {
        let cancelled = false;
        Promise.all([
            api("/api/meetings"),
            api("/api/actions"),
        ])
            .then(([m, a]) => {
            if (cancelled)
                return;
            setError(null);
            setMeetings(m.meetings);
            setActions(a.actions);
        })
            .catch((err) => {
            if (!cancelled) {
                setError(err instanceof Error ? err.message : "Failed to load data.");
            }
        })
            .finally(() => {
            if (!cancelled)
                setLoading(false);
        });
        return () => {
            cancelled = true;
        };
    }, []);
    const createMeeting = useCallback(async (input) => {
        const { meeting } = await api("/api/meetings", {
            method: "POST",
            body: JSON.stringify(input),
        });
        await refresh();
        return meeting;
    }, [refresh]);
    const updateMeeting = useCallback(async (id, patch) => {
        const { meeting } = await api(`/api/meetings/${id}`, {
            method: "PATCH",
            body: JSON.stringify(patch),
        });
        setMeetings((prev) => prev.map((m) => (m.id === id ? meeting : m)));
        return meeting;
    }, []);
    const deleteMeeting = useCallback(async (id) => {
        await api(`/api/meetings/${id}`, { method: "DELETE" });
        setMeetings((prev) => prev.filter((m) => m.id !== id));
        setActions((prev) => prev.filter((a) => a.meetingId !== id));
    }, []);
    const createAction = useCallback(async (meetingId, data) => {
        const { action } = await api(`/api/meetings/${meetingId}/actions`, {
            method: "POST",
            body: JSON.stringify(data),
        });
        setActions((prev) => [...prev, action]);
        return action;
    }, []);
    const updateAction = useCallback(async (id, patch) => {
        const { action } = await api(`/api/actions/${id}`, {
            method: "PATCH",
            body: JSON.stringify(patch),
        });
        setActions((prev) => prev.map((a) => (a.id === id ? action : a)));
        return action;
    }, []);
    const deleteAction = useCallback(async (id) => {
        await api(`/api/actions/${id}`, { method: "DELETE" });
        setActions((prev) => prev.filter((a) => a.id !== id));
    }, []);
    const generateSummary = useCallback(async (meetingId) => {
        const result = await api("/api/ai/summarize", { method: "POST", body: JSON.stringify({ meetingId }) });
        setMeetings((prev) => prev.map((m) => (m.id === meetingId ? result.meeting : m)));
        return result;
    }, []);
    const extractActions = useCallback(async (meetingId) => {
        const result = await api("/api/ai/extract", {
            method: "POST",
            body: JSON.stringify({ meetingId }),
        });
        if (result.actions.length > 0) {
            setActions((prev) => [...prev, ...result.actions]);
        }
        return result;
    }, []);
    const allTags = useMemo(() => [...new Set(meetings.flatMap((m) => m.tags))].sort(), [meetings]);
    const value = {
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
export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx)
        throw new Error("useApp must be used inside <AppProvider>.");
    return ctx;
}
