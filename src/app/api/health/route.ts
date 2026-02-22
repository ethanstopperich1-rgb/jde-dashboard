import { NextResponse } from "next/server";

export async function GET() {
  // Google OAuth: connected if we have client ID + secret + refresh token
  const googleOAuth = !!(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN
  );

  const connections = {
    google_sheets: googleOAuth && !!process.env.GOOGLE_SHEETS_MASTER_ID,
    google_drive: googleOAuth && !!process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID,
    gmail: googleOAuth, // Gmail works as soon as OAuth is connected
    google_calendar: googleOAuth,
    retell: !!process.env.RETELL_API_KEY,
    anthropic: !!process.env.ANTHROPIC_API_KEY,
    ghl: !!(process.env.GHL_API_KEY && process.env.GHL_LOCATION_ID),
  };

  // Separate check: has OAuth credentials but no refresh token yet?
  const googleOAuthConfigured = !!(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  const connectedCount = Object.values(connections).filter(Boolean).length;
  const totalServices = Object.keys(connections).length;

  return NextResponse.json({
    status: connectedCount === totalServices ? "healthy" : "partial",
    connections,
    googleOAuthConfigured,
    googleOAuthConnected: googleOAuth,
    needsGoogleSetup: googleOAuth && (!process.env.GOOGLE_SHEETS_MASTER_ID || !process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID),
    summary: `${connectedCount}/${totalServices} services connected`,
  });
}
