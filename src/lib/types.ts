// ============================================================
// JDE Direct Mail Orchestrator — Core Types
// ============================================================

/** The 7 GHL pipeline stages in order */
export type PipelineStage =
  | "Ad Form Sent"
  | "Ad Form Received"
  | "Submitted to Mail House"
  | "Proof Review"
  | "Sent to Dealer"
  | "Dealer Approved"
  | "Print Confirmed";

/** Campaign health status */
export type CampaignStatus = "On Track" | "At Risk" | "Delayed";

/** Who triggered an action */
export type TriggerSource = "system" | "manual" | "voice" | "cron";

/** A single campaign row from the Master Sheet */
export interface Campaign {
  id: string;                    // JDE-YYYY-NNN
  dealerName: string;
  dealerContactName: string;
  dealerContactEmail: string;
  eventDate: string;             // YYYY-MM-DD
  eventLocation: string;
  mailHouseEmail: string;
  currentStage: PipelineStage;
  daysUntilEvent: number;
  status: CampaignStatus;
  driveFolderUrl: string;
  ghlOpportunityId: string;
  ghlLink: string;
  proofCount: number;
  lastAction: string;
  lastActionDate: string;        // ISO datetime
  createdDate: string;           // ISO datetime
  notes: string;
  adFormReceivedDate: string;
  firstProofDate: string;
  dealerApprovalDate: string;
  printConfirmedDate: string;
  /** 1-based row number in the sheet (for updates) */
  sheetRow?: number;
}

/** Data from the campaign intake form */
export interface CampaignIntakeData {
  dealerName: string;
  dealerContactName: string;
  dealerContactEmail: string;
  eventStartDate: string;        // YYYY-MM-DD
  eventLocation: string;
  mailHouseEmail: string;
  notes?: string;
}

/** Activity log entry */
export interface ActivityLogEntry {
  timestamp: string;
  campaignId: string;
  action: string;
  details: string;
  triggeredBy: TriggerSource;
}

/** Drive folder structure IDs returned after creation */
export interface CampaignFolders {
  rootFolderId: string;
  rootFolderUrl: string;
  adFormsFolderId: string;
  proofsFolderId: string;
  zipAnalysisFolderId: string;
  approvalsFolderId: string;
  correspondenceFolderId: string;
}

/** GoHighLevel opportunity data */
export interface GHLOpportunity {
  id: string;
  name: string;
  stageId: string;
  status: string;
  contactId: string;
  pipelineId: string;
  customFields: Record<string, string>;
}

/** Parsed email data */
export interface ParsedEmail {
  messageId: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  date: string;
  attachments: EmailAttachment[];
}

export interface EmailAttachment {
  filename: string;
  mimeType: string;
  data: string; // base64
  size: number;
}

/** Timeline milestones calculated from event date */
export interface CampaignTimeline {
  eventDate: string;
  kickoffDate: string;
  adFormDeadline: string;
  firstProofTarget: string;
  internalReviewTarget: string;
  dealerApprovalTarget: string;
  printConfirmationTarget: string;
}

/** Orchestrator task request */
export interface OrchestrateRequest {
  workflow: string;
  campaignId?: string;
  context?: Record<string, unknown>;
}

/** Retell custom function request payload */
export interface RetellFunctionRequest {
  name: string;
  args: Record<string, string>;
  call: {
    transcript: string;
    call_id: string;
  };
}

/** Retell post-call webhook payload */
export interface RetellPostCallPayload {
  call_id: string;
  agent_id: string;
  call_status: string;
  start_timestamp: number;
  end_timestamp: number;
  duration_ms: number;
  transcript: string;
  call_analysis?: {
    call_summary?: string;
    user_sentiment?: string;
    custom_analysis_data?: Record<string, unknown>;
  };
}

// ─────────────────────────────────────────────────────────────
// Ad Form — Vehicle inventory sent TO the dealer
// Dealer fills this out with their featured vehicles for the mailer.
// Sent FROM mike@justdriveevents.com TO dealer, CC: Danette + Nate
// ─────────────────────────────────────────────────────────────

/** Single vehicle line item on the Ad Form */
export interface AdFormVehicle {
  slot: number;
  year: string;
  make: string;
  model: string;
  stock: string;
  salePrice: string;
  downPayment: string;
  monthlyPayment: string;
  mileage: string;
  term: number;
  apr: string;
  plusTTF: boolean;
  type: "pre-owned" | "new-lease";
  /** Lease-specific fields */
  msrp?: string;
  milesPerYear?: number;
  dispFee?: string;
  overMileageFee?: string;
}

// ─────────────────────────────────────────────────────────────
// Campaign Detail Form — Sent TO the mail house
// Contains dealership info, event dates, mail piece specs, insurance,
// mail drops schedule, business hours, call center details.
// Sent FROM mike@justdriveevents.com TO Kent@automail1.com
// CC: dara@daradesign.com, danette, nate
// ─────────────────────────────────────────────────────────────

/** Mail drop schedule entry */
export interface MailDrop {
  date: string;
  quantity: number;
}

/** Campaign detail form sent to the mail house */
export interface CampaignDetailForm {
  dealerName: string;
  dealerAddress: string;
  dealerPhone: string;
  eventStartDate: string;
  eventEndDate: string;
  mailPieceType: string;
  totalPieceCount: number;
  mailDrops: MailDrop[];
  insurancePrizes: string;
  giveawayPremium: string;
  businessHours: {
    weekday: string;
    saturday: string;
    sunday: string;
  };
  callCenterNumber: string;
}

/** Campaign update fields (partial) */
export type CampaignUpdate = Partial<
  Pick<
    Campaign,
    | "currentStage"
    | "status"
    | "proofCount"
    | "lastAction"
    | "lastActionDate"
    | "notes"
    | "adFormReceivedDate"
    | "firstProofDate"
    | "dealerApprovalDate"
    | "printConfirmedDate"
    | "ghlOpportunityId"
    | "ghlLink"
    | "driveFolderUrl"
  >
>;
