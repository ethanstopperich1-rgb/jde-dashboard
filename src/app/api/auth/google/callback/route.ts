// ============================================================
// GET /api/auth/google/callback — Handle OAuth redirect
// ============================================================
//
// Google redirects here after the user consents.
// We exchange the code for tokens and show the refresh token
// so the user can save it as an env var in Vercel.
//
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { exchangeCode } from "@/lib/google/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (error) {
    return NextResponse.redirect(
      `${appUrl}/settings?error=${encodeURIComponent(`Google OAuth denied: ${error}`)}`
    );
  }

  if (!code) {
    return NextResponse.redirect(
      `${appUrl}/settings?error=${encodeURIComponent("No authorization code received from Google")}`
    );
  }

  try {
    const tokens = await exchangeCode(code);

    // Redirect to settings with the refresh token so the user can see it
    // and we can store it. In production, you'd store this more securely.
    return NextResponse.redirect(
      `${appUrl}/settings?google_connected=true&refresh_token=${encodeURIComponent(tokens.refresh_token)}`
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Token exchange failed";
    return NextResponse.redirect(
      `${appUrl}/settings?error=${encodeURIComponent(msg)}`
    );
  }
}
