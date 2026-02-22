// ============================================================
// Google Drive API v3 — Campaign Folder Management
// ============================================================

import { getDriveClient } from "./auth";
import { DRIVE_SUBFOLDERS } from "../constants";
import { buildDriveFolderUrl, getCampaignFolderName } from "../utils";
import type { CampaignFolders } from "../types";

const drive = () => getDriveClient();

/**
 * Find a folder by name inside a parent folder.
 * Returns the folder ID or null if not found.
 */
async function findFolder(name: string, parentId: string): Promise<string | null> {
  const res = await drive().files.list({
    q: `name='${name.replace(/'/g, "\\'")}' and '${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: "files(id, name)",
    spaces: "drive",
  });
  return res.data.files?.[0]?.id ?? null;
}

/**
 * Create a folder inside a parent folder. Returns the new folder ID.
 */
async function createFolder(name: string, parentId: string): Promise<string> {
  const res = await drive().files.create({
    requestBody: {
      name,
      mimeType: "application/vnd.google-apps.folder",
      parents: [parentId],
    },
    fields: "id",
  });
  return res.data.id!;
}

/**
 * Find or create a folder by name inside a parent.
 */
async function findOrCreate(name: string, parentId: string): Promise<string> {
  const existing = await findFolder(name, parentId);
  if (existing) return existing;
  return createFolder(name, parentId);
}

/**
 * Create the full campaign folder structure:
 *   Root / Dealerships / [Dealer Name] / [Dealer Name] - [Date] / { subfolders }
 *
 * Returns all folder IDs and the root campaign folder URL.
 */
export async function createCampaignFolders(
  dealerName: string,
  eventDate: string
): Promise<CampaignFolders> {
  const rootId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
  if (!rootId) throw new Error("GOOGLE_DRIVE_ROOT_FOLDER_ID is not set");

  // 1. Find or create "Dealerships" folder under root
  const dealershipsId = await findOrCreate("Dealerships", rootId);

  // 2. Find or create dealer folder
  const dealerFolderId = await findOrCreate(dealerName, dealershipsId);

  // 3. Create event folder (always new)
  const eventFolderName = getCampaignFolderName(dealerName, eventDate);
  const eventFolderId = await createFolder(eventFolderName, dealerFolderId);

  // 4. Create sub-folders
  const subFolderIds: Record<string, string> = {};
  for (const sub of DRIVE_SUBFOLDERS) {
    subFolderIds[sub] = await createFolder(sub, eventFolderId);
  }

  return {
    rootFolderId: eventFolderId,
    rootFolderUrl: buildDriveFolderUrl(eventFolderId),
    adFormsFolderId: subFolderIds["Ad Forms"],
    proofsFolderId: subFolderIds["Proofs"],
    zipAnalysisFolderId: subFolderIds["Zip Analysis"],
    approvalsFolderId: subFolderIds["Approvals"],
    correspondenceFolderId: subFolderIds["Correspondence"],
  };
}

/**
 * Upload a file to a specific Drive folder.
 * Returns the file ID and web view link.
 */
export async function uploadFile(
  folderId: string,
  fileName: string,
  mimeType: string,
  content: Buffer | string
): Promise<{ fileId: string; webViewLink: string }> {
  const media = {
    mimeType,
    body: typeof content === "string" ? Buffer.from(content, "base64") : content,
  };

  // Use the Readable stream approach for googleapis
  const { Readable } = await import("stream");
  const stream = new Readable();
  stream.push(typeof content === "string" ? Buffer.from(content, "base64") : content);
  stream.push(null);

  const res = await drive().files.create({
    requestBody: {
      name: fileName,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: stream,
    },
    fields: "id, webViewLink",
  });

  return {
    fileId: res.data.id!,
    webViewLink: res.data.webViewLink || buildDriveFolderUrl(res.data.id!),
  };
}

/**
 * Get the web view URL for a file or folder.
 */
export async function getFileUrl(fileId: string): Promise<string> {
  const res = await drive().files.get({
    fileId,
    fields: "webViewLink",
  });
  return res.data.webViewLink || buildDriveFolderUrl(fileId);
}

/**
 * Copy a Google Docs/Sheets template into a target folder with a new name.
 * Returns the new file ID and web view link.
 *
 * Used for:
 * - Copying the blank Ad Form spreadsheet template into the campaign's Ad Forms folder
 * - Copying the Campaign Detail Form doc template into the campaign's Correspondence folder
 */
export async function copyTemplate(
  templateFileId: string,
  newName: string,
  targetFolderId: string
): Promise<{ fileId: string; webViewLink: string }> {
  const res = await drive().files.copy({
    fileId: templateFileId,
    requestBody: {
      name: newName,
      parents: [targetFolderId],
    },
    fields: "id, webViewLink",
  });

  return {
    fileId: res.data.id!,
    webViewLink: res.data.webViewLink || `https://docs.google.com/document/d/${res.data.id}/edit`,
  };
}
