import type { DbShape } from "./types";

/**
 * Seed data written to data/db.json the first time the app runs.
 * The completed meetings have realistic notes that mention decisions and
 * people volunteering for work, so the AI action-item extraction
 * (Gemini or the built-in fallback) has something real to work on.
 */
export function seedDb(): DbShape {
  return {
    meetings: [
      {
        id: "m1",
        title: "Q1 Product Roadmap Review",
        date: "2026-12-01T10:00:00.000Z",
        durationMins: 60,
        attendees: ["Aarav Mehta", "Priya Sharma", "Rohan Kapoor", "Sneha Patel"],
        tags: ["product", "roadmap"],
        notes: [
          "We reviewed the draft Q1 roadmap and agreed the top priority is the new onboarding flow, because activation is still our weakest funnel step. The analytics dashboard beta was well received by the pilot customers, and the team decided to move it into general availability in February.",
          "There was a long discussion about the marketplace integration. The team decided to postpone the marketplace integration to Q2, since the payments work is already behind schedule and we do not want two risky launches in the same quarter.",
          "Priya will draft the onboarding flow wireframes by Friday. Aarav will prepare the pricing comparison for the analytics dashboard. Rohan agreed to review the mobile app v2 scope document before the next review.",
          "TODO: Schedule user interviews with five beta customers. Action: Sneha to book the design review session for next week.",
        ].join("\n\n"),
        summary: null,
        status: "completed",
        createdAt: "2026-11-28T09:15:00.000Z",
      },
      {
        id: "m2",
        title: "Sprint Planning — Engineering",
        date: "2026-12-02T11:00:00.000Z",
        durationMins: 45,
        attendees: ["Rohan Kapoor", "Ananya Iyer", "Vikram Rao", "Kabir Singh"],
        tags: ["engineering", "sprint"],
        notes: [
          "The team planned the next two-week sprint and committed to fourteen story points. The payments module refactor is the biggest item, and we agreed to split it into two smaller tickets so it can be reviewed properly.",
          "Staging latency came up again. Vikram explained that the staging database is undersized compared to production, which is why load tests keep timing out. The team decided to request a staging upgrade this sprint instead of working around it.",
          "Rohan will set up the CI pipeline for the new service. Ananya will write unit tests for the payments module. Kabir will pair with Ananya on the checkout bug on Thursday.",
          "Vikram agreed to investigate the staging server latency issue. TODO: Update the API documentation for the v2 endpoints.",
        ].join("\n\n"),
        summary: null,
        status: "completed",
        createdAt: "2026-11-30T08:40:00.000Z",
      },
      {
        id: "m3",
        title: "Client Onboarding — Acme Corp",
        date: "2026-12-03T15:30:00.000Z",
        durationMins: 30,
        attendees: ["Sneha Patel", "Aarav Mehta", "Laura Chen"],
        tags: ["client", "onboarding"],
        notes: [
          "We kicked off the onboarding for Acme Corp. Laura walked us through their current workflow and their main pain point is manual reporting, which takes their ops team almost a full day every week. The team agreed that automated weekly reports should be part of their initial setup, not a later add-on.",
          "Single sign-on is a hard requirement for Acme's IT team, so the go-live date depends on the SSO configuration being tested in their sandbox first. We decided on a phased rollout: twenty users in the pilot group, then the full company in January.",
          "Sneha will send the onboarding checklist to the Acme team by Wednesday. Laura will share the brand assets and SSO details from Acme's side. Action: Aarav to configure the sandbox workspace for Acme.",
          "TODO: Draft the data migration plan for Acme's historical reports.",
        ].join("\n\n"),
        summary: null,
        status: "completed",
        createdAt: "2026-12-01T13:05:00.000Z",
      },
      {
        id: "m4",
        title: "Marketing Campaign Sync",
        date: "2026-12-04T16:00:00.000Z",
        durationMins: 40,
        attendees: ["Priya Sharma", "Kabir Singh", "Meera Joshi"],
        tags: ["marketing"],
        notes: [
          "We reviewed the January campaign plan. The theme is settled: 'Start the year organised'. The team decided to lead with short video ads because the Diwali campaign videos outperformed static creatives by a wide margin.",
          "Budget was the main debate. Priya proposed shifting more spend to YouTube after the recent CPM increases on other platforms, and the team agreed to test a 60/40 split for the first two weeks before committing the full budget.",
          "Meera will design the landing page creatives for the January campaign. Priya will finalise the ad budget breakdown. Kabir agreed to set up the campaign tracking dashboard.",
          "TODO: Compile the influencer shortlist for the launch week.",
        ].join("\n\n"),
        summary: null,
        status: "completed",
        createdAt: "2026-12-02T10:22:00.000Z",
      },
      {
        id: "m5",
        title: "Design Review — Mobile App Redesign",
        date: "2026-12-08T10:30:00.000Z",
        durationMins: 60,
        attendees: ["Sneha Patel", "Meera Joshi", "Rohan Kapoor"],
        tags: ["design", "mobile"],
        notes: "Agenda: review the new navigation concepts and the updated home screen. Please bring feedback on the prototype shared in the design channel.",
        summary: null,
        status: "scheduled",
        createdAt: "2026-12-03T09:00:00.000Z",
      },
      {
        id: "m6",
        title: "Weekly Team Retrospective",
        date: "2026-12-09T17:00:00.000Z",
        durationMins: 30,
        attendees: ["Aarav Mehta", "Priya Sharma", "Rohan Kapoor", "Ananya Iyer", "Vikram Rao", "Kabir Singh", "Sneha Patel", "Meera Joshi"],
        tags: ["team", "retro"],
        notes: "",
        summary: null,
        status: "scheduled",
        createdAt: "2026-12-03T09:05:00.000Z",
      },
    ],
    actions: [
      { id: "a1", meetingId: "m1", text: "Draft the onboarding flow wireframes", owner: "Priya Sharma", dueDate: "2026-12-05", done: false, createdAt: "2026-12-01T11:05:00.000Z" },
      { id: "a2", meetingId: "m1", text: "Prepare the pricing comparison for the analytics dashboard", owner: "Aarav Mehta", dueDate: "2026-12-04", done: true, createdAt: "2026-12-01T11:06:00.000Z" },
      { id: "a3", meetingId: "m1", text: "Schedule user interviews with five beta customers", owner: "Unassigned", dueDate: null, done: false, createdAt: "2026-12-01T11:07:00.000Z" },
      { id: "a4", meetingId: "m2", text: "Set up the CI pipeline for the new service", owner: "Rohan Kapoor", dueDate: "2026-12-09", done: false, createdAt: "2026-12-02T11:50:00.000Z" },
      { id: "a5", meetingId: "m2", text: "Write unit tests for the payments module", owner: "Ananya Iyer", dueDate: "2026-12-10", done: false, createdAt: "2026-12-02T11:51:00.000Z" },
      { id: "a6", meetingId: "m2", text: "Investigate the staging server latency issue", owner: "Vikram Rao", dueDate: "2026-12-03", done: true, createdAt: "2026-12-02T11:52:00.000Z" },
      { id: "a7", meetingId: "m3", text: "Send the onboarding checklist to the Acme team", owner: "Sneha Patel", dueDate: "2026-12-03", done: true, createdAt: "2026-12-03T16:05:00.000Z" },
      { id: "a8", meetingId: "m3", text: "Configure the sandbox workspace for Acme", owner: "Aarav Mehta", dueDate: "2026-12-06", done: false, createdAt: "2026-12-03T16:06:00.000Z" },
      { id: "a9", meetingId: "m4", text: "Design the landing page creatives for the January campaign", owner: "Meera Joshi", dueDate: "2026-12-11", done: false, createdAt: "2026-12-04T16:45:00.000Z" },
      { id: "a10", meetingId: "m4", text: "Set up the campaign tracking dashboard", owner: "Kabir Singh", dueDate: "2026-12-08", done: false, createdAt: "2026-12-04T16:46:00.000Z" },
    ],
  };
}
