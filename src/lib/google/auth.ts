// ============================================================
// Google OAuth 2.0 Authentication
// ============================================================
//
// Uses OAuth 2.0 with a refresh token instead of service accounts.
// User clicks "Connect Google" → redirected to Google consent →
// callback stores refresh token as GOOGLE_REFRESH_TOKEN env var.
//
// Required env vars:
//   GOOGLE_CLIENT_ID      — OAuth client ID
//   GOOGLE_CLIENT_SECRET  — OAuth client secret
//   GOOGLE_REFRESH_TOKEN  — Stored after first OAuth flow
//   NEXT_PUBLIC_APP_URL   — For building callback URL
//
// ============================================================

import { google } from "googleapis";

const SCOPES = [
  "https://www.googleapis.com/auth/drive",
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/calendar",
];

let oauthClient: InstanceType<typeof google.auth.OAuth2> | null = null;

/**
 * Build the OAuth2 client (shared singleton).
 */
function getOAuthClient() {
  if (oauthClient) return oauthClient;

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set. " +
        "Go to Settings → Connect Google to set up."
    );
  }

  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/google/callback`;

  oauthClient = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

  // If we have a stored refresh token, set it
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  if (refreshToken) {
    oauthClient.setCredentials({ refresh_token: refreshToken });
  }

  return oauthClient;
}

/**
 * Generate the Google OAuth consent URL.
 * User is redirected here to authorize the app.
 */
export function getAuthUrl(): string {
  const client = getOAuthClient();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent", // Force consent to always get refresh token
    scope: SCOPES,
  });
}

/**
 * Exchange an authorization code for tokens.
 * Returns the refresh token to be stored.
 */
export async function exchangeCode(code: string): Promise<{
  access_token: string;
  refresh_token: string;
  expiry_date: number;
}> {
  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);

  if (!tokens.refresh_token) {
    throw new Error(
      "No refresh token returned. Try revoking app access at myaccount.google.com/permissions and reconnecting."
    );
  }

  client.setCredentials(tokens);

  return {
    access_token: tokens.access_token || "",
    refresh_token: tokens.refresh_token,
    expiry_date: tokens.expiry_date || 0,
  };
}

/**
 * Get an authenticated OAuth2 client with valid credentials.
 * This is used by all Google API wrappers (Drive, Gmail, Sheets, Calendar).
 */
export function getGoogleAuth() {
  const client = getOAuthClient();

  if (!process.env.GOOGLE_REFRESH_TOKEN) {
    throw new Error(
      "Google is not connected. Go to Settings → Connect Google."
    );
  }

  // Ensure credentials are set
  if (!client.credentials.refresh_token) {
    client.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  }

  return client;
}

/**
 * Check if Google OAuth is configured and has a refresh token.
 */
export function isGoogleConnected(): boolean {
  return !!(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN
  );
}

/** Pre-configured Drive client */
export function getDriveClient() {
  return google.drive({ version: "v3", auth: getGoogleAuth() });
}

/** Pre-configured Gmail client */
export function getGmailClient() {
  return google.gmail({ version: "v1", auth: getGoogleAuth() });
}

/** Pre-configured Sheets client */
export function getSheetsClient() {
  return google.sheets({ version: "v4", auth: getGoogleAuth() });
}

/** Pre-configured Calendar client */
export function getCalendarClient() {
  return google.calendar({ version: "v3", auth: getGoogleAuth() });
}

/** Available OAuth scopes (for reference) */
export { SCOPES as GOOGLE_SCOPES };
