// ============================================================
// Claude Agent Tool Definitions (JSON Schema for Anthropic API)
// ============================================================

import type Anthropic from "@anthropic-ai/sdk";

export const ORCHESTRATOR_TOOLS: Anthropic.Tool[] = [
  {
    name: "create_drive_folders",
    description:
      "Create the full Google Drive folder structure for a new campaign. Creates: Dealerships/[Dealer Name]/[Dealer Name - Date]/{ Ad Forms, Proofs, Zip Analysis, Approvals, Correspondence }",
    input_schema: {
      type: "object" as const,
      properties: {
        dealer_name: {
          type: "string",
          description: "The dealership name",
        },
        event_date: {
          type: "string",
          description: "The event date in YYYY-MM-DD format",
        },
      },
      required: ["dealer_name", "event_date"],
    },
  },
  {
    name: "send_email",
    description:
      "Send an email via Gmail. Use for sending ad forms, proofs, print confirmations, or follow-ups to dealers and the mail house.",
    input_schema: {
      type: "object" as const,
      properties: {
        to: {
          type: "string",
          description: "Recipient email address",
        },
        subject: {
          type: "string",
          description: "Email subject line",
        },
        body: {
          type: "string",
          description: "Email body in HTML format",
        },
      },
      required: ["to", "subject", "body"],
    },
  },
  {
    name: "upload_to_drive",
    description:
      "Upload a file to a specific Google Drive campaign subfolder (Ad Forms, Proofs, Zip Analysis, Approvals, or Correspondence).",
    input_schema: {
      type: "object" as const,
      properties: {
        folder_id: {
          type: "string",
          description: "The Google Drive folder ID to upload to",
        },
        file_name: {
          type: "string",
          description: "Name of the file to upload",
        },
        content: {
          type: "string",
          description: "Base64-encoded file content",
        },
        mime_type: {
          type: "string",
          description: "MIME type of the file (e.g., application/pdf, image/png)",
        },
      },
      required: ["folder_id", "file_name", "content", "mime_type"],
    },
  },
  {
    name: "update_master_sheet",
    description:
      "Update fields in the Master Google Sheets dashboard for a campaign. Use to update stage, status, dates, proof count, last action, etc.",
    input_schema: {
      type: "object" as const,
      properties: {
        campaign_id: {
          type: "string",
          description: "The campaign ID (e.g., JDE-2026-001)",
        },
        updates: {
          type: "object",
          description:
            "Key-value pairs of fields to update. Valid keys: currentStage, status, proofCount, lastAction, lastActionDate, notes, adFormReceivedDate, firstProofDate, dealerApprovalDate, printConfirmedDate, ghlOpportunityId, ghlLink, driveFolderUrl",
        },
      },
      required: ["campaign_id", "updates"],
    },
  },
  {
    name: "add_activity_log",
    description:
      "Add an entry to the campaign Activity Log in Google Sheets. Use after every significant action.",
    input_schema: {
      type: "object" as const,
      properties: {
        campaign_id: {
          type: "string",
          description: "The campaign ID",
        },
        action: {
          type: "string",
          description: "Short action name (e.g., 'Drive folders created', 'Ad form sent to dealer')",
        },
        details: {
          type: "string",
          description: "Additional details about the action",
        },
      },
      required: ["campaign_id", "action", "details"],
    },
  },
  {
    name: "advance_ghl_stage",
    description:
      "Advance a GoHighLevel opportunity to a new pipeline stage. Stages must advance sequentially.",
    input_schema: {
      type: "object" as const,
      properties: {
        opportunity_id: {
          type: "string",
          description: "The GoHighLevel opportunity ID",
        },
        new_stage: {
          type: "string",
          description:
            "The target stage name. One of: 'Ad Form Sent', 'Ad Form Received', 'Submitted to Mail House', 'Proof Review', 'Sent to Dealer', 'Dealer Approved', 'Print Confirmed'",
          enum: [
            "Ad Form Sent",
            "Ad Form Received",
            "Submitted to Mail House",
            "Proof Review",
            "Sent to Dealer",
            "Dealer Approved",
            "Print Confirmed",
          ],
        },
      },
      required: ["opportunity_id", "new_stage"],
    },
  },
  {
    name: "create_ghl_opportunity",
    description:
      "Create a new GoHighLevel opportunity in the JDE pipeline for a campaign. Returns the opportunity ID.",
    input_schema: {
      type: "object" as const,
      properties: {
        dealer_name: {
          type: "string",
          description: "Dealership name",
        },
        contact_name: {
          type: "string",
          description: "Dealer contact person name",
        },
        contact_email: {
          type: "string",
          description: "Dealer contact email",
        },
        event_date: {
          type: "string",
          description: "Event date (YYYY-MM-DD)",
        },
        event_location: {
          type: "string",
          description: "Event location/market",
        },
        drive_folder_url: {
          type: "string",
          description: "Google Drive campaign folder URL",
        },
      },
      required: ["dealer_name", "contact_name", "contact_email", "event_date", "event_location"],
    },
  },
  {
    name: "get_campaign_status",
    description:
      "Look up the current status and details of a campaign by campaign ID or dealer name.",
    input_schema: {
      type: "object" as const,
      properties: {
        campaign_id: {
          type: "string",
          description: "Campaign ID (e.g., JDE-2026-001). Provide either this or dealer_name.",
        },
        dealer_name: {
          type: "string",
          description: "Dealer name to search for. Provide either this or campaign_id.",
        },
      },
      required: [],
    },
  },
  {
    name: "get_all_campaigns",
    description: "Get all campaigns, optionally filtered by stage or status.",
    input_schema: {
      type: "object" as const,
      properties: {
        stage_filter: {
          type: "string",
          description: "Filter by pipeline stage name (optional)",
        },
        status_filter: {
          type: "string",
          description: "Filter by status: 'On Track', 'At Risk', or 'Delayed' (optional)",
        },
      },
      required: [],
    },
  },
  {
    name: "parse_incoming_email",
    description:
      "Fetch and parse an incoming email by message ID. Returns sender, subject, body, and attachments. Use to determine email type (proof, approval, change request, ad form).",
    input_schema: {
      type: "object" as const,
      properties: {
        message_id: {
          type: "string",
          description: "The Gmail message ID to fetch and parse",
        },
      },
      required: ["message_id"],
    },
  },
  {
    name: "create_calendar_event",
    description: "Create a calendar milestone reminder for a campaign deadline.",
    input_schema: {
      type: "object" as const,
      properties: {
        title: {
          type: "string",
          description: "Event title (e.g., '[JDE] Ad Form Deadline — Orlando Toyota')",
        },
        date: {
          type: "string",
          description: "Event date in YYYY-MM-DD format",
        },
        description: {
          type: "string",
          description: "Event description with context",
        },
      },
      required: ["title", "date", "description"],
    },
  },
  {
    name: "send_notification",
    description:
      "Send an internal notification via Slack and/or email for alerts, errors, or important events.",
    input_schema: {
      type: "object" as const,
      properties: {
        channel: {
          type: "string",
          description: "Notification channel: 'slack', 'email', or 'both'",
          enum: ["slack", "email", "both"],
        },
        message: {
          type: "string",
          description: "The notification message",
        },
      },
      required: ["channel", "message"],
    },
  },
  {
    name: "get_campaign_timeline",
    description:
      "Calculate all milestone dates for a campaign based on the event date. Returns kickoff date, ad form deadline, proof target, approval target, and print confirmation target.",
    input_schema: {
      type: "object" as const,
      properties: {
        event_date: {
          type: "string",
          description: "Event date in YYYY-MM-DD format",
        },
      },
      required: ["event_date"],
    },
  },
  {
    name: "copy_template",
    description:
      "Copy a Google Docs or Sheets template into a campaign folder with a new name. Used during campaign kickoff to create blank Ad Form (spreadsheet sent to dealer) and Campaign Detail Form (document sent to mail house). Returns the new file ID and shareable link.",
    input_schema: {
      type: "object" as const,
      properties: {
        template_id: {
          type: "string",
          description:
            "The Google Drive file ID of the template to copy. Use AD_FORM_TEMPLATE_ID for the vehicle inventory spreadsheet, or CAMPAIGN_DETAIL_TEMPLATE_ID for the mail house campaign detail document.",
        },
        new_name: {
          type: "string",
          description:
            "Name for the copied file (e.g., 'Ad Form - Michigan City Ford - 2026-02-07')",
        },
        target_folder_id: {
          type: "string",
          description:
            "Google Drive folder ID to place the copy in. Use the Ad Forms folder for ad form copies, or Correspondence folder for campaign detail form copies.",
        },
      },
      required: ["template_id", "new_name", "target_folder_id"],
    },
  },
];
