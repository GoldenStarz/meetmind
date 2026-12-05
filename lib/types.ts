// Shared data models for MeetMind.

export type MeetingStatus = "scheduled" | "completed";

export interface Meeting {
  id: string;
  title: string;
  /** ISO datetime string of when the meeting takes place. */
  date: string;
  durationMins: number;
  attendees: string[];
  tags: string[];
  /** Raw notes / transcript pasted or typed by the user. */
  notes: string;
  /** AI-generated (or fallback-generated) summary, once created. */
  summary: string | null;
  status: MeetingStatus;
  createdAt: string;
}

export interface ActionItem {
  id: string;
  meetingId: string;
  text: string;
  owner: string;
  /** ISO date string (yyyy-mm-dd) or null when no deadline was given. */
  dueDate: string | null;
  done: boolean;
  createdAt: string;
}

/** Shape of the JSON database file (data/db.json). */
export interface DbShape {
  meetings: Meeting[];
  actions: ActionItem[];
}

/** Payload accepted when creating / editing a meeting. */
export interface MeetingInput {
  title: string;
  date: string;
  durationMins?: number;
  attendees?: string[];
  tags?: string[];
  notes?: string;
  status?: MeetingStatus;
}
