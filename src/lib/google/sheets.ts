// ============================================================
// Google Sheets API v4 — Master Dashboard Read/Write
// ============================================================

import { getSheetsClient } from "./auth";
import {
  CAMPAIGNS_SHEET,
  ACTIVITY_LOG_SHEET,
  SHEET_COLUMNS,
} from "../constants";
import { rowToCampaign, campaignToRow, nowISO, calculateStatus } from "../utils";
import type { Campaign, CampaignUpdate, ActivityLogEntry, TriggerSource, PipelineStage } from "../types";

const sheets = () => getSheetsClient();
const spreadsheetId = () => {
  const id = process.env.GOOGLE_SHEETS_MASTER_ID;
  if (!id) throw new Error("GOOGLE_SHEETS_MASTER_ID is not set");
  return id;
};

/**
 * Read all campaigns from the Campaigns sheet.
 */
export async function getAllCampaigns(): Promise<Campaign[]> {
  const res = await sheets().spreadsheets.values.get({
    spreadsheetId: spreadsheetId(),
    range: `${CAMPAIGNS_SHEET}!A2:V`,
  });

  const rows = res.data.values || [];
  return rows.map((row, i) => {
    const campaign = rowToCampaign(row, i);
    // Recalculate status dynamically
    if (campaign.eventDate && campaign.currentStage) {
      campaign.status = calculateStatus(campaign.currentStage, campaign.eventDate);
    }
    return campaign;
  });
}

/**
 * Find a campaign by its ID.
 */
export async function getCampaignById(campaignId: string): Promise<Campaign | null> {
  const all = await getAllCampaigns();
  return all.find((c) => c.id === campaignId) || null;
}

/**
 * Find a campaign by dealer name (case-insensitive partial match).
 */
export async function findCampaignByDealer(dealerName: string): Promise<Campaign | null> {
  const all = await getAllCampaigns();
  const lower = dealerName.toLowerCase();
  return (
    all.find(
      (c) =>
        c.dealerName.toLowerCase().includes(lower) &&
        c.currentStage !== "Print Confirmed"
    ) ||
    all.find((c) => c.dealerName.toLowerCase().includes(lower)) ||
    null
  );
}

/**
 * Find a campaign by dealer name and event date.
 */
export async function findCampaignByDealerAndDate(
  dealerName: string,
  eventDate: string
): Promise<Campaign | null> {
  const all = await getAllCampaigns();
  return (
    all.find(
      (c) =>
        c.dealerName.toLowerCase() === dealerName.toLowerCase() &&
        c.eventDate === eventDate
    ) || null
  );
}

/**
 * Add a new campaign row to the sheet.
 */
export async function addCampaign(campaign: Campaign): Promise<void> {
  const row = campaignToRow(campaign);
  await sheets().spreadsheets.values.append({
    spreadsheetId: spreadsheetId(),
    range: `${CAMPAIGNS_SHEET}!A:V`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [row],
    },
  });
}

/**
 * Update specific fields of a campaign by its sheet row number.
 */
export async function updateCampaign(
  sheetRow: number,
  updates: CampaignUpdate
): Promise<void> {
  const data: { range: string; values: string[][] }[] = [];

  const colMap: Record<keyof CampaignUpdate, number> = {
    currentStage: SHEET_COLUMNS.CURRENT_STAGE,
    status: SHEET_COLUMNS.STATUS,
    proofCount: SHEET_COLUMNS.PROOF_COUNT,
    lastAction: SHEET_COLUMNS.LAST_ACTION,
    lastActionDate: SHEET_COLUMNS.LAST_ACTION_DATE,
    notes: SHEET_COLUMNS.NOTES,
    adFormReceivedDate: SHEET_COLUMNS.AD_FORM_RECEIVED_DATE,
    firstProofDate: SHEET_COLUMNS.FIRST_PROOF_DATE,
    dealerApprovalDate: SHEET_COLUMNS.DEALER_APPROVAL_DATE,
    printConfirmedDate: SHEET_COLUMNS.PRINT_CONFIRMED_DATE,
    ghlOpportunityId: SHEET_COLUMNS.GHL_OPPORTUNITY_ID,
    ghlLink: SHEET_COLUMNS.GHL_LINK,
    driveFolderUrl: SHEET_COLUMNS.DRIVE_FOLDER_URL,
  };

  for (const [key, value] of Object.entries(updates)) {
    const col = colMap[key as keyof CampaignUpdate];
    if (col !== undefined && value !== undefined) {
      const colLetter = String.fromCharCode(65 + col); // A=0, B=1, ...
      data.push({
        range: `${CAMPAIGNS_SHEET}!${colLetter}${sheetRow}`,
        values: [[String(value)]],
      });
    }
  }

  if (data.length === 0) return;

  await sheets().spreadsheets.values.batchUpdate({
    spreadsheetId: spreadsheetId(),
    requestBody: {
      valueInputOption: "USER_ENTERED",
      data,
    },
  });
}

/**
 * Update campaign stage and recalculate status.
 */
export async function updateCampaignStage(
  campaign: Campaign,
  newStage: PipelineStage
): Promise<void> {
  if (!campaign.sheetRow) throw new Error("Campaign sheetRow is required");

  const newStatus = calculateStatus(newStage, campaign.eventDate);
  await updateCampaign(campaign.sheetRow, {
    currentStage: newStage,
    status: newStatus,
    lastAction: `Stage advanced to ${newStage}`,
    lastActionDate: nowISO(),
  });
}

/**
 * Add an entry to the Activity Log sheet.
 */
export async function addActivityLog(
  campaignId: string,
  action: string,
  details: string,
  triggeredBy: TriggerSource = "system"
): Promise<void> {
  await sheets().spreadsheets.values.append({
    spreadsheetId: spreadsheetId(),
    range: `${ACTIVITY_LOG_SHEET}!A:E`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[nowISO(), campaignId, action, details, triggeredBy]],
    },
  });
}

/**
 * Get recent activity log entries.
 */
export async function getRecentActivity(limit = 20): Promise<ActivityLogEntry[]> {
  const res = await sheets().spreadsheets.values.get({
    spreadsheetId: spreadsheetId(),
    range: `${ACTIVITY_LOG_SHEET}!A2:E`,
  });

  const rows = res.data.values || [];
  return rows
    .map((row) => ({
      timestamp: row[0] || "",
      campaignId: row[1] || "",
      action: row[2] || "",
      details: row[3] || "",
      triggeredBy: (row[4] || "system") as TriggerSource,
    }))
    .reverse()
    .slice(0, limit);
}

/**
 * Get count of existing campaigns (for ID generation).
 */
export async function getCampaignCount(): Promise<number> {
  const all = await getAllCampaigns();
  return all.length;
}
