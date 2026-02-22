// ============================================================
// Mem0 — Persistent Dealer Memory Layer (REST API)
// ============================================================

const MEM0_BASE_URL = "https://api.mem0.ai/v1";

function getApiKey(): string | null {
  const key = process.env.MEM0_API_KEY;
  if (!key) {
    console.warn("MEM0_API_KEY not set — memory features disabled");
    return null;
  }
  return key;
}

function headers(apiKey: string): Record<string, string> {
  return {
    Authorization: `Token ${apiKey}`,
    "Content-Type": "application/json",
  };
}

/**
 * Search for memories related to a dealer.
 */
export async function getDealerMemory(dealerEmail: string): Promise<string> {
  try {
    const apiKey = getApiKey();
    if (!apiKey) return "No memory available.";

    const res = await fetch(`${MEM0_BASE_URL}/memories/search/`, {
      method: "POST",
      headers: headers(apiKey),
      body: JSON.stringify({
        query: `Dealer ${dealerEmail}`,
        user_id: dealerEmail,
        limit: 10,
      }),
    });

    if (!res.ok) {
      console.error("Mem0 search error:", res.status, await res.text());
      return "Memory lookup unavailable.";
    }

    const data = await res.json();
    const results = Array.isArray(data) ? data : data.results || [];

    if (results.length === 0) {
      return "This is their first interaction.";
    }

    const memories = results
      .map((r: { memory?: string }) => r.memory)
      .filter(Boolean);

    return memories.join(" | ") || "This is their first interaction.";
  } catch (error) {
    console.error("Mem0 search error:", error);
    return "Memory lookup unavailable.";
  }
}

/**
 * Add a memory entry for a dealer after a call or interaction.
 */
export async function addCallMemory(
  dealerEmail: string,
  transcriptSummary: string,
  campaignId: string
): Promise<void> {
  try {
    const apiKey = getApiKey();
    if (!apiKey) return;

    const res = await fetch(`${MEM0_BASE_URL}/memories/`, {
      method: "POST",
      headers: headers(apiKey),
      body: JSON.stringify({
        messages: [{ role: "user", content: transcriptSummary }],
        user_id: dealerEmail,
        metadata: {
          campaignId,
          source: "retell_call",
          timestamp: new Date().toISOString(),
        },
      }),
    });

    if (!res.ok) {
      console.error("Mem0 add error:", res.status, await res.text());
    }
  } catch (error) {
    console.error("Mem0 add error:", error);
  }
}
