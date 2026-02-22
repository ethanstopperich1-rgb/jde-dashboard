// ============================================================
// Retell AI Webhook Signature Verification
// ============================================================

import crypto from "crypto";

/**
 * Verify the X-Retell-Signature header on incoming webhook requests.
 * Uses HMAC-SHA256 with the Retell API key.
 */
export function verifyRetellSignature(
  body: string,
  signature: string | null
): boolean {
  if (!signature) return false;

  const apiKey = process.env.RETELL_API_KEY;
  if (!apiKey) return false;

  const expectedSignature = crypto
    .createHmac("sha256", apiKey)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}
