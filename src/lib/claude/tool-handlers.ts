// ============================================================
// Claude Agent Tool Handlers — Execute Tool Calls
// ============================================================

import { createCampaignFolders, uploadFile, copyTemplate } from "../google/drive";
import { sendEmail as gmailSend, getEmail } from "../google/gmail";
import {
  getCampaignById,
  findCampaignByDealer,
  getAllCampaigns,
  updateCampaign,
  addActivityLog,
} from "../google/sheets";
import { createMilestoneEvent } from "../google/calendar";
import {
  createOpportunity,
  updateOpportunityStage,
  getPipelineStages,
  buildOpportunityUrl,
} from "../ghl/client";
import { sendSlackNotification, sendInternalAlert, sendCriticalAlert } from "../notifications";
import { calculateTimeline, nowISO } from "../utils";
import type { CampaignUpdate, PipelineStage } from "../types";

// Cache pipeline stage IDs
let stageIdCache: Record<string, string> | null = null;

async function getStageId(stageName: string): Promise<string> {
  if (!stageIdCache) {
    stageIdCache = await getPipelineStages();
  }
  const id = stageIdCache[stageName];
  if (!id) throw new Error(`Unknown pipeline stage: ${stageName}`);
  return id;
}

/**
 * Execute a tool call by name and return the result.
 */
export async function executeToolCall(
  toolName: string,
  input: Record<string, unknown>
): Promise<string> {
  try {
    switch (toolName) {
      case "create_drive_folders": {
        const folders = await createCampaignFolders(
          input.dealer_name as string,
          input.event_date as string
        );
        return JSON.stringify({
          success: true,
          message: `Drive folders created for ${input.dealer_name}`,
          rootFolderUrl: folders.rootFolderUrl,
          folderIds: {
            root: folders.rootFolderId,
            adForms: folders.adFormsFolderId,
            proofs: folders.proofsFolderId,
            zipAnalysis: folders.zipAnalysisFolderId,
            approvals: folders.approvalsFolderId,
            correspondence: folders.correspondenceFolderId,
          },
        });
      }

      case "send_email": {
        const messageId = await gmailSend(
          input.to as string,
          input.subject as string,
          input.body as string
        );
        return JSON.stringify({
          success: true,
          message: `Email sent to ${input.to}`,
          messageId,
        });
      }

      case "upload_to_drive": {
        const result = await uploadFile(
          input.folder_id as string,
          input.file_name as string,
          input.mime_type as string,
          input.content as string
        );
        return JSON.stringify({
          success: true,
          message: `File "${input.file_name}" uploaded`,
          fileId: result.fileId,
          webViewLink: result.webViewLink,
        });
      }

      case "update_master_sheet": {
        const campaign = await getCampaignById(input.campaign_id as string);
        if (!campaign) {
          return JSON.stringify({ success: false, error: `Campaign ${input.campaign_id} not found` });
        }
        const updates = input.updates as CampaignUpdate;
        updates.lastActionDate = nowISO();
        await updateCampaign(campaign.sheetRow!, updates);
        return JSON.stringify({
          success: true,
          message: `Campaign ${input.campaign_id} updated`,
          updatedFields: Object.keys(updates),
        });
      }

      case "add_activity_log": {
        await addActivityLog(
          input.campaign_id as string,
          input.action as string,
          input.details as string,
          "system"
        );
        return JSON.stringify({
          success: true,
          message: `Activity logged for ${input.campaign_id}`,
        });
      }

      case "advance_ghl_stage": {
        const stageId = await getStageId(input.new_stage as string);
        await updateOpportunityStage(input.opportunity_id as string, stageId);
        return JSON.stringify({
          success: true,
          message: `GHL opportunity ${input.opportunity_id} advanced to "${input.new_stage}"`,
        });
      }

      case "create_ghl_opportunity": {
        const stageId = await getStageId("Ad Form Sent");
        const opp = await createOpportunity({
          name: `${input.dealer_name} - ${input.event_date}`,
          stageId,
          contactName: input.contact_name as string,
          contactEmail: input.contact_email as string,
        });
        const link = buildOpportunityUrl(opp.id);
        return JSON.stringify({
          success: true,
          message: `GHL opportunity created for ${input.dealer_name}`,
          opportunityId: opp.id,
          opportunityUrl: link,
        });
      }

      case "get_campaign_status": {
        let campaign;
        if (input.campaign_id) {
          campaign = await getCampaignById(input.campaign_id as string);
        } else if (input.dealer_name) {
          campaign = await findCampaignByDealer(input.dealer_name as string);
        }
        if (!campaign) {
          return JSON.stringify({ success: false, error: "Campaign not found" });
        }
        return JSON.stringify({
          success: true,
          campaign: {
            id: campaign.id,
            dealerName: campaign.dealerName,
            eventDate: campaign.eventDate,
            eventLocation: campaign.eventLocation,
            currentStage: campaign.currentStage,
            daysUntilEvent: campaign.daysUntilEvent,
            status: campaign.status,
            proofCount: campaign.proofCount,
            lastAction: campaign.lastAction,
            driveFolderUrl: campaign.driveFolderUrl,
            ghlOpportunityId: campaign.ghlOpportunityId,
          },
        });
      }

      case "get_all_campaigns": {
        let campaigns = await getAllCampaigns();
        if (input.stage_filter) {
          campaigns = campaigns.filter(
            (c) => c.currentStage === input.stage_filter
          );
        }
        if (input.status_filter) {
          campaigns = campaigns.filter(
            (c) => c.status === input.status_filter
          );
        }
        return JSON.stringify({
          success: true,
          count: campaigns.length,
          campaigns: campaigns.map((c) => ({
            id: c.id,
            dealerName: c.dealerName,
            eventDate: c.eventDate,
            currentStage: c.currentStage,
            daysUntilEvent: c.daysUntilEvent,
            status: c.status,
          })),
        });
      }

      case "parse_incoming_email": {
        const email = await getEmail(input.message_id as string);
        return JSON.stringify({
          success: true,
          email: {
            from: email.from,
            to: email.to,
            subject: email.subject,
            bodyPreview: email.body.substring(0, 500),
            date: email.date,
            attachmentCount: email.attachments.length,
            attachments: email.attachments.map((a) => ({
              filename: a.filename,
              mimeType: a.mimeType,
              size: a.size,
            })),
          },
        });
      }

      case "create_calendar_event": {
        const event = await createMilestoneEvent(
          input.title as string,
          input.date as string,
          input.description as string
        );
        return JSON.stringify({
          success: true,
          message: `Calendar event created: ${input.title}`,
          eventId: event.eventId,
          htmlLink: event.htmlLink,
        });
      }

      case "send_notification": {
        const channel = input.channel as string;
        const message = input.message as string;
        if (channel === "slack") {
          await sendSlackNotification(message);
        } else if (channel === "email") {
          await sendInternalAlert("Notification", message);
        } else {
          await sendCriticalAlert("Notification", message);
        }
        return JSON.stringify({
          success: true,
          message: `Notification sent via ${channel}`,
        });
      }

      case "get_campaign_timeline": {
        const timeline = calculateTimeline(input.event_date as string);
        return JSON.stringify({
          success: true,
          timeline,
        });
      }

      case "copy_template": {
        const result = await copyTemplate(
          input.template_id as string,
          input.new_name as string,
          input.target_folder_id as string
        );
        return JSON.stringify({
          success: true,
          message: `Template copied as "${input.new_name}"`,
          fileId: result.fileId,
          webViewLink: result.webViewLink,
        });
      }

      default:
        return JSON.stringify({ success: false, error: `Unknown tool: ${toolName}` });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`Tool ${toolName} failed:`, errorMessage);
    return JSON.stringify({
      success: false,
      error: `Tool ${toolName} failed: ${errorMessage}`,
    });
  }
}
