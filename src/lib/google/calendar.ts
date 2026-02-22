// ============================================================
// Google Calendar API v3 — Milestone Reminders
// ============================================================

import { getCalendarClient } from "./auth";

const calendar = () => getCalendarClient();

/**
 * Create a milestone reminder event on the primary calendar.
 */
export async function createMilestoneEvent(
  title: string,
  date: string,
  description: string
): Promise<{ eventId: string; htmlLink: string }> {
  const res = await calendar().events.insert({
    calendarId: "primary",
    requestBody: {
      summary: title,
      description,
      start: {
        date, // All-day event
      },
      end: {
        date,
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 60 },
          { method: "popup", minutes: 30 },
        ],
      },
    },
  });

  return {
    eventId: res.data.id!,
    htmlLink: res.data.htmlLink || "",
  };
}

/**
 * Create multiple milestone events for a campaign timeline.
 */
export async function createCampaignMilestones(
  dealerName: string,
  timeline: {
    adFormDeadline: string;
    firstProofTarget: string;
    dealerApprovalTarget: string;
    printConfirmationTarget: string;
    eventDate: string;
  }
): Promise<void> {
  const events = [
    {
      title: `[JDE] Ad Form Deadline — ${dealerName}`,
      date: timeline.adFormDeadline,
      description: `Ad form should be received from ${dealerName} by this date.`,
    },
    {
      title: `[JDE] First Proof Target — ${dealerName}`,
      date: timeline.firstProofTarget,
      description: `First proof from mail house expected for ${dealerName}.`,
    },
    {
      title: `[JDE] Dealer Approval Target — ${dealerName}`,
      date: timeline.dealerApprovalTarget,
      description: `Dealer approval should be received from ${dealerName} by this date.`,
    },
    {
      title: `[JDE] Print Confirmation — ${dealerName}`,
      date: timeline.printConfirmationTarget,
      description: `Print confirmation should be sent for ${dealerName} by this date.`,
    },
    {
      title: `[JDE] EVENT DAY — ${dealerName}`,
      date: timeline.eventDate,
      description: `Sales event for ${dealerName} starts today.`,
    },
  ];

  for (const evt of events) {
    await createMilestoneEvent(evt.title, evt.date, evt.description);
  }
}
