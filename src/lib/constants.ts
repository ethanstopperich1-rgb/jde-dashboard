// ============================================================
// JDE Direct Mail Orchestrator — Constants
// ============================================================

import type { PipelineStage } from "./types";

/** Ordered pipeline stages — index = display order */
export const PIPELINE_STAGES: PipelineStage[] = [
  "Ad Form Sent",
  "Ad Form Received",
  "Submitted to Mail House",
  "Proof Review",
  "Sent to Dealer",
  "Dealer Approved",
  "Print Confirmed",
];

/** Stage index lookup for ordering / comparisons */
export const STAGE_INDEX: Record<PipelineStage, number> = {
  "Ad Form Sent": 0,
  "Ad Form Received": 1,
  "Submitted to Mail House": 2,
  "Proof Review": 3,
  "Sent to Dealer": 4,
  "Dealer Approved": 5,
  "Print Confirmed": 6,
};

/** Google Drive sub-folder names per campaign */
export const DRIVE_SUBFOLDERS = [
  "Ad Forms",
  "Proofs",
  "Zip Analysis",
  "Approvals",
  "Correspondence",
] as const;

/** Master Sheet column mapping (0-indexed) */
export const SHEET_COLUMNS = {
  CAMPAIGN_ID: 0,
  DEALER_NAME: 1,
  DEALER_CONTACT_NAME: 2,
  DEALER_CONTACT_EMAIL: 3,
  EVENT_DATE: 4,
  EVENT_LOCATION: 5,
  MAIL_HOUSE_EMAIL: 6,
  CURRENT_STAGE: 7,
  DAYS_UNTIL_EVENT: 8,
  STATUS: 9,
  DRIVE_FOLDER_URL: 10,
  GHL_OPPORTUNITY_ID: 11,
  GHL_LINK: 12,
  PROOF_COUNT: 13,
  LAST_ACTION: 14,
  LAST_ACTION_DATE: 15,
  CREATED_DATE: 16,
  NOTES: 17,
  AD_FORM_RECEIVED_DATE: 18,
  FIRST_PROOF_DATE: 19,
  DEALER_APPROVAL_DATE: 20,
  PRINT_CONFIRMED_DATE: 21,
} as const;

/** Column headers for the Campaigns sheet (row 1) */
export const SHEET_HEADERS = [
  "Campaign ID",
  "Dealer Name",
  "Dealer Contact Name",
  "Dealer Contact Email",
  "Event Date",
  "Event Location / Market",
  "Mail House Email",
  "Current Stage",
  "Days Until Event",
  "Status",
  "Drive Folder URL",
  "GHL Opportunity ID",
  "GHL Link",
  "Proof Count",
  "Last Action",
  "Last Action Date",
  "Created Date",
  "Notes",
  "Ad Form Received Date",
  "First Proof Date",
  "Dealer Approval Date",
  "Print Confirmed Date",
];

/** Activity Log sheet headers */
export const ACTIVITY_LOG_HEADERS = [
  "Timestamp",
  "Campaign ID",
  "Action",
  "Details",
  "Triggered By",
];

/** Sheet names */
export const CAMPAIGNS_SHEET = "Campaigns";
export const ACTIVITY_LOG_SHEET = "Activity Log";

/** Timeline offsets in days (from event date, going backward) */
export const TIMELINE = {
  KICKOFF_DAYS_BEFORE: 28,      // 4 weeks
  AD_FORM_DEADLINE_DAYS: 25,    // 3.5 weeks
  FIRST_PROOF_TARGET_DAYS: 21,  // 3 weeks
  INTERNAL_REVIEW_DAYS: 21,     // 3 weeks
  DEALER_APPROVAL_DAYS: 14,     // 2 weeks
  PRINT_CONFIRMATION_DAYS: 14,  // 2 weeks
  FOLLOW_UP_INTERVAL_HOURS: 48,
} as const;

/** Default mail house email (pre-populated in intake form) */
export const DEFAULT_MAIL_HOUSE_EMAIL = "Kent@automail1.com";

// ─────────────────────────────────────────────────────────────
// Email Routing — Who sends what to whom
// ─────────────────────────────────────────────────────────────

/** JDE team email addresses */
export const JDE_EMAILS = {
  MIKE: "mike@justdriveevents.com",
  DANETTE: "danette@justdriveevents.com",
  NATE: "nate@justdriveevents.com",
  PHONE: "407.491.7411",
} as const;

/** Mail house contacts */
export const MAIL_HOUSE = {
  PRIMARY: "Kent@automail1.com",
  DESIGNER: "dara@daradesign.com",
} as const;

/**
 * Ad Form (vehicle inventory spreadsheet)
 * - Sent FROM mike@justdriveevents.com
 * - Sent TO dealer contact email
 * - CC: Danette + Nate
 *
 * Dealer fills in their featured vehicles: year, make, model, stock#,
 * sale price, down payment, monthly payment, mileage, term, APR.
 * Pre-owned vehicles (7 slots) + New/Lease vehicles (3 slots).
 */
export const AD_FORM_ROUTING = {
  FROM: JDE_EMAILS.MIKE,
  CC: [JDE_EMAILS.DANETTE, JDE_EMAILS.NATE],
} as const;

/**
 * Campaign Detail Form (mail house instruction document)
 * - Sent FROM mike@justdriveevents.com
 * - Sent TO Kent@automail1.com (mail house)
 * - CC: dara@daradesign.com, danette, nate
 *
 * Contains: dealership info, event dates, mail piece type (e.g. 11x17
 * half fold with pull tab), piece count, mail drops schedule, insurance/
 * prize details, business hours, call center number.
 */
export const CAMPAIGN_DETAIL_ROUTING = {
  FROM: JDE_EMAILS.MIKE,
  TO: MAIL_HOUSE.PRIMARY,
  CC: [MAIL_HOUSE.DESIGNER, JDE_EMAILS.DANETTE, JDE_EMAILS.NATE],
} as const;

// ─────────────────────────────────────────────────────────────
// Campaign Detail Form fields (sent to mail house)
// ─────────────────────────────────────────────────────────────

export const MAIL_PIECE_TYPES = [
  "11x17 Half Fold with Pull Tab",
  "11x17 Half Fold",
  "9x12 Flat",
  "6x11 Postcard",
  "8.5x11 Letter",
] as const;

export const DEFAULT_MAIL_PIECE = "11x17 Half Fold with Pull Tab" as const;

// ─────────────────────────────────────────────────────────────
// Ad Form vehicle slot structure
// ─────────────────────────────────────────────────────────────

export const AD_FORM_PRE_OWNED_SLOTS = 7;
export const AD_FORM_NEW_LEASE_SLOTS = 3;
export const AD_FORM_DEFAULT_TERM = 72;
export const AD_FORM_DEFAULT_APR = "6.99%";
export const AD_FORM_DEFAULT_PLUS_TTF = true;

// ─────────────────────────────────────────────────────────────
// Google Doc/Sheet Template IDs
// These templates are copied for each new campaign.
// ─────────────────────────────────────────────────────────────

/** Blank Ad Form spreadsheet template (sent to dealer) */
export const AD_FORM_TEMPLATE_ID = "1vMV1FVmmfiTBdsUQcJ9ePAUkkUX8UKc94ke-sW6wOMU";

/** Campaign Detail Form doc template (sent to mail house) */
export const CAMPAIGN_DETAIL_TEMPLATE_ID = "1HodKC1I_mC7QlIMLi4Bj-Equ5pCjeLI-";

/** Max tool calls per orchestrator invocation (safety limit) */
export const MAX_TOOL_CALLS = 20;

/** Status color map for UI badges */
export const STATUS_COLORS: Record<string, string> = {
  "On Track": "bg-emerald-100 text-emerald-800 border-emerald-200",
  "At Risk": "bg-amber-100 text-amber-800 border-amber-200",
  "Delayed": "bg-red-100 text-red-800 border-red-200",
};

/** Stage badge colors */
export const STAGE_COLORS: Record<string, string> = {
  "Ad Form Sent": "bg-blue-100 text-blue-800",
  "Ad Form Received": "bg-indigo-100 text-indigo-800",
  "Submitted to Mail House": "bg-violet-100 text-violet-800",
  "Proof Review": "bg-amber-100 text-amber-800",
  "Sent to Dealer": "bg-orange-100 text-orange-800",
  "Dealer Approved": "bg-emerald-100 text-emerald-800",
  "Print Confirmed": "bg-green-100 text-green-800",
};
