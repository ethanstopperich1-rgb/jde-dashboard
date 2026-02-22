// ============================================================
// GET /api/auth/google — Redirect to Google OAuth consent screen
// ============================================================

import { NextResponse } from "next/server";
import { getAuthUrl } from "@/lib/google/auth";

export async function GET() {
  try {
    const url = getAuthUrl();
    return NextResponse.redirect(url);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "OAuth setup error";
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/settings?error=${encodeURIComponent(msg)}`
    );
  }
}
