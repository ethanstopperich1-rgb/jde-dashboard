// ============================================================
// GoHighLevel REST API Client
// ============================================================

const GHL_BASE = "https://services.leadconnectorhq.com";

function getHeaders() {
  const apiKey = process.env.GHL_API_KEY;
  if (!apiKey) throw new Error("GHL_API_KEY is not set");

  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    Version: "2021-07-28",
  };
}

function locationId() {
  const id = process.env.GHL_LOCATION_ID;
  if (!id) throw new Error("GHL_LOCATION_ID is not set");
  return id;
}

function pipelineId() {
  const id = process.env.GHL_PIPELINE_ID;
  if (!id) throw new Error("GHL_PIPELINE_ID is not set");
  return id;
}

/**
 * Get all pipeline stages. Returns stage name → stageId map.
 */
export async function getPipelineStages(): Promise<Record<string, string>> {
  const res = await fetch(
    `${GHL_BASE}/opportunities/pipelines/${pipelineId()}?locationId=${locationId()}`,
    { headers: getHeaders() }
  );

  if (!res.ok) {
    throw new Error(`GHL getPipelineStages failed: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  const stages: Record<string, string> = {};
  for (const stage of data.pipeline?.stages || []) {
    stages[stage.name] = stage.id;
  }
  return stages;
}

/**
 * Create a new opportunity in the pipeline.
 */
export async function createOpportunity(data: {
  name: string;
  stageId: string;
  contactName: string;
  contactEmail: string;
  customFields?: Record<string, string>;
}): Promise<{ id: string }> {
  // First, find or create a contact
  const contactId = await findOrCreateContact(data.contactName, data.contactEmail);

  const res = await fetch(`${GHL_BASE}/opportunities/`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      pipelineId: pipelineId(),
      locationId: locationId(),
      name: data.name,
      stageId: data.stageId,
      contactId,
      status: "open",
    }),
  });

  if (!res.ok) {
    throw new Error(`GHL createOpportunity failed: ${res.status} ${await res.text()}`);
  }

  const result = await res.json();
  return { id: result.opportunity?.id || result.id };
}

/**
 * Update the stage of an existing opportunity.
 */
export async function updateOpportunityStage(
  opportunityId: string,
  stageId: string
): Promise<void> {
  const res = await fetch(`${GHL_BASE}/opportunities/${opportunityId}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({
      pipelineId: pipelineId(),
      stageId,
    }),
  });

  if (!res.ok) {
    throw new Error(`GHL updateOpportunityStage failed: ${res.status} ${await res.text()}`);
  }
}

/**
 * Get opportunity details.
 */
export async function getOpportunity(opportunityId: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${GHL_BASE}/opportunities/${opportunityId}`, {
    headers: getHeaders(),
  });

  if (!res.ok) {
    throw new Error(`GHL getOpportunity failed: ${res.status} ${await res.text()}`);
  }

  return res.json();
}

/**
 * Find or create a contact by email.
 */
async function findOrCreateContact(name: string, email: string): Promise<string> {
  // Search for existing contact
  const searchRes = await fetch(
    `${GHL_BASE}/contacts/?locationId=${locationId()}&query=${encodeURIComponent(email)}&limit=1`,
    { headers: getHeaders() }
  );

  if (searchRes.ok) {
    const searchData = await searchRes.json();
    if (searchData.contacts?.length > 0) {
      return searchData.contacts[0].id;
    }
  }

  // Create new contact
  const nameParts = name.split(" ");
  const firstName = nameParts[0] || name;
  const lastName = nameParts.slice(1).join(" ") || "";

  const createRes = await fetch(`${GHL_BASE}/contacts/`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      locationId: locationId(),
      firstName,
      lastName,
      email,
    }),
  });

  if (!createRes.ok) {
    throw new Error(`GHL createContact failed: ${createRes.status} ${await createRes.text()}`);
  }

  const createData = await createRes.json();
  return createData.contact?.id || createData.id;
}

/**
 * Build the full GHL opportunity URL.
 */
export function buildOpportunityUrl(opportunityId: string): string {
  return `https://app.gohighlevel.com/v2/location/${locationId()}/opportunities/${opportunityId}`;
}
