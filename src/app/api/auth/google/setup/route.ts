// ============================================================
// POST /api/auth/google/setup — Create Master Sheet + Drive Folder
// ============================================================
//
// Called after OAuth is connected. Creates:
// 1. A new Google Sheet "JDE Campaign Dashboard" with headers
// 2. A new Drive folder "JDE Campaigns" as the root folder
//
// Returns the IDs so they can be saved as env vars.
//
// ============================================================

import { NextResponse } from "next/server";
import { getDriveClient, getSheetsClient } from "@/lib/google/auth";
import { SHEET_HEADERS, ACTIVITY_LOG_HEADERS, CAMPAIGNS_SHEET, ACTIVITY_LOG_SHEET } from "@/lib/constants";

export async function POST() {
  try {
    const drive = getDriveClient();
    const sheets = getSheetsClient();

    // ── 1. Create root Drive folder ────────────────────────────
    const folderRes = await drive.files.create({
      requestBody: {
        name: "JDE Campaigns",
        mimeType: "application/vnd.google-apps.folder",
      },
      fields: "id, webViewLink",
    });

    const rootFolderId = folderRes.data.id!;
    const rootFolderUrl = folderRes.data.webViewLink || "";

    // Create "Dealerships" sub-folder
    await drive.files.create({
      requestBody: {
        name: "Dealerships",
        mimeType: "application/vnd.google-apps.folder",
        parents: [rootFolderId],
      },
      fields: "id",
    });

    // ── 2. Create master Google Sheet ──────────────────────────
    const sheetRes = await sheets.spreadsheets.create({
      requestBody: {
        properties: {
          title: "JDE Campaign Dashboard",
        },
        sheets: [
          {
            properties: {
              title: CAMPAIGNS_SHEET,
              index: 0,
              gridProperties: { frozenRowCount: 1 },
            },
          },
          {
            properties: {
              title: ACTIVITY_LOG_SHEET,
              index: 1,
              gridProperties: { frozenRowCount: 1 },
            },
          },
        ],
      },
    });

    const spreadsheetId = sheetRes.data.spreadsheetId!;
    const spreadsheetUrl = sheetRes.data.spreadsheetUrl || "";

    // ── 3. Write headers to both sheets ────────────────────────
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: "RAW",
        data: [
          {
            range: `${CAMPAIGNS_SHEET}!A1:V1`,
            values: [SHEET_HEADERS],
          },
          {
            range: `${ACTIVITY_LOG_SHEET}!A1:E1`,
            values: [ACTIVITY_LOG_HEADERS],
          },
        ],
      },
    });

    // ── 4. Bold + freeze the header rows ───────────────────────
    const sheetsData = sheetRes.data.sheets || [];
    const campaignSheetId = sheetsData[0]?.properties?.sheetId || 0;
    const activitySheetId = sheetsData[1]?.properties?.sheetId || 0;

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          // Bold Campaigns headers
          {
            repeatCell: {
              range: {
                sheetId: campaignSheetId,
                startRowIndex: 0,
                endRowIndex: 1,
              },
              cell: {
                userEnteredFormat: {
                  textFormat: { bold: true },
                  backgroundColor: { red: 0.15, green: 0.15, blue: 0.15 },
                },
              },
              fields: "userEnteredFormat(textFormat,backgroundColor)",
            },
          },
          // Bold Activity Log headers
          {
            repeatCell: {
              range: {
                sheetId: activitySheetId,
                startRowIndex: 0,
                endRowIndex: 1,
              },
              cell: {
                userEnteredFormat: {
                  textFormat: { bold: true },
                  backgroundColor: { red: 0.15, green: 0.15, blue: 0.15 },
                },
              },
              fields: "userEnteredFormat(textFormat,backgroundColor)",
            },
          },
          // Auto-resize columns on Campaigns sheet
          {
            autoResizeDimensions: {
              dimensions: {
                sheetId: campaignSheetId,
                dimension: "COLUMNS",
                startIndex: 0,
                endIndex: SHEET_HEADERS.length,
              },
            },
          },
        ],
      },
    });

    return NextResponse.json({
      success: true,
      spreadsheetId,
      spreadsheetUrl,
      rootFolderId,
      rootFolderUrl,
      message: "Master spreadsheet and Drive folder created successfully!",
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Setup failed";
    console.error("Google setup failed:", msg);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
