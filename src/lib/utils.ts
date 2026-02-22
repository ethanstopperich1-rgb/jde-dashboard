// ============================================================
// JDE Direct Mail Orchestrator — Utility Functions
// ============================================================

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, subDays, differenceInDays, parseISO, differenceInHours } from "date-fns";
import type { Campaign, CampaignStatus, CampaignTimeline, PipelineStage } from "./types";
import { STAGE_INDEX, TIMELINE } from "./constants";

/** Tailwind class merge helper */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Generate a campaign ID: JDE-YYYY-NNN */
export function generateCampaignId(existingCount: number): string {
  const year = new Date().getFullYear();
  const num = String(existingCount + 1).padStart(3, "0");
  return `JDE-${year}-${num}`;
}

/** Calculate all timeline milestones from an event date */
export function calculateTimeline(eventDateStr: string): CampaignTimeline {
  const eventDate = parseISO(eventDateStr);
  return {
    eventDate: eventDateStr,
    kickoffDate: format(subDays(eventDate, TIMELINE.KICKOFF_DAYS_BEFORE), "yyyy-MM-dd"),
    adFormDeadline: format(subDays(eventDate, TIMELINE.AD_FORM_DEADLINE_DAYS), "yyyy-MM-dd"),
    firstProofTarget: format(subDays(eventDate, TIMELINE.FIRST_PROOF_TARGET_DAYS), "yyyy-MM-dd"),
    internalReviewTarget: format(subDays(eventDate, TIMELINE.INTERNAL_REVIEW_DAYS), "yyyy-MM-dd"),
    dealerApprovalTarget: format(subDays(eventDate, TIMELINE.DEALER_APPROVAL_DAYS), "yyyy-MM-dd"),
    printConfirmationTarget: format(subDays(eventDate, TIMELINE.PRINT_CONFIRMATION_DAYS), "yyyy-MM-dd"),
  };
}

/** Calculate days until event from today */
export function daysUntilEvent(eventDateStr: string): number {
  return differenceInDays(parseISO(eventDateStr), new Date());
}

/** Determine campaign status based on stage and days until event */
export function calculateStatus(stage: PipelineStage, eventDateStr: string): CampaignStatus {
  const days = daysUntilEvent(eventDateStr);
  const stageIdx = STAGE_INDEX[stage];

  // Completed campaigns are always on track
  if (stage === "Print Confirmed") return "On Track";

  // Less than 7 days and not in final stages
  if (days < 7 && stageIdx < STAGE_INDEX["Dealer Approved"]) return "Delayed";

  // Less than 14 days and not past Sent to Dealer
  if (days < 14 && stageIdx < STAGE_INDEX["Sent to Dealer"]) return "At Risk";

  // Less than 21 days and still waiting for ad form
  if (days < 21 && stageIdx < STAGE_INDEX["Submitted to Mail House"]) return "At Risk";

  return "On Track";
}

/** Check if a follow-up is overdue (48+ hours since last action) */
export function isFollowUpOverdue(lastActionDateStr: string): boolean {
  if (!lastActionDateStr) return true;
  const hours = differenceInHours(new Date(), parseISO(lastActionDateStr));
  return hours >= TIMELINE.FOLLOW_UP_INTERVAL_HOURS;
}

/** Format a date for display */
export function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

/** Format a datetime for display */
export function formatDateTime(dateStr: string): string {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "MMM d, yyyy h:mm a");
  } catch {
    return dateStr;
  }
}

/** Get the Google Drive folder name for a campaign */
export function getCampaignFolderName(dealerName: string, eventDate: string): string {
  return `${dealerName} - ${eventDate}`;
}

/** Build a GHL opportunity link */
export function buildGHLLink(opportunityId: string, locationId: string): string {
  return `https://app.gohighlevel.com/v2/location/${locationId}/opportunities/${opportunityId}`;
}

/** Build a Google Drive folder link from folder ID */
export function buildDriveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${folderId}`;
}

/** Parse a row from the sheet into a Campaign object */
export function rowToCampaign(row: string[], rowIndex: number): Campaign {
  return {
    id: row[0] || "",
    dealerName: row[1] || "",
    dealerContactName: row[2] || "",
    dealerContactEmail: row[3] || "",
    eventDate: row[4] || "",
    eventLocation: row[5] || "",
    mailHouseEmail: row[6] || "",
    currentStage: (row[7] || "Ad Form Sent") as PipelineStage,
    daysUntilEvent: row[4] ? daysUntilEvent(row[4]) : 0,
    status: (row[9] || "On Track") as CampaignStatus,
    driveFolderUrl: row[10] || "",
    ghlOpportunityId: row[11] || "",
    ghlLink: row[12] || "",
    proofCount: parseInt(row[13] || "0", 10),
    lastAction: row[14] || "",
    lastActionDate: row[15] || "",
    createdDate: row[16] || "",
    notes: row[17] || "",
    adFormReceivedDate: row[18] || "",
    firstProofDate: row[19] || "",
    dealerApprovalDate: row[20] || "",
    printConfirmedDate: row[21] || "",
    sheetRow: rowIndex + 2, // +2 because row 1 is header, array is 0-indexed
  };
}

/** Convert a Campaign object to a sheet row */
export function campaignToRow(c: Campaign): string[] {
  return [
    c.id,
    c.dealerName,
    c.dealerContactName,
    c.dealerContactEmail,
    c.eventDate,
    c.eventLocation,
    c.mailHouseEmail,
    c.currentStage,
    String(c.daysUntilEvent),
    c.status,
    c.driveFolderUrl,
    c.ghlOpportunityId,
    c.ghlLink,
    String(c.proofCount),
    c.lastAction,
    c.lastActionDate,
    c.createdDate,
    c.notes,
    c.adFormReceivedDate,
    c.firstProofDate,
    c.dealerApprovalDate,
    c.printConfirmedDate,
  ];
}

/** Get current ISO timestamp */
export function nowISO(): string {
  return new Date().toISOString();
}
