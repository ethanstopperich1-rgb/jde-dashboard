// Script to create both Retell agents
// Run: node scripts/create-agents.mjs

const RETELL_KEY = "key_afea1b63597f7f264d83ece3d6c5";
const APP_URL = "https://jde-dashboard.vercel.app";

async function createLLM(prompt, beginMessage, tools) {
  const res = await fetch("https://api.retellai.com/create-retell-llm", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RETELL_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      general_prompt: prompt,
      begin_message: beginMessage,
      general_tools: tools,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`LLM creation failed (${res.status}): ${err}`);
  }
  return res.json();
}

async function createAgent(name, llmId, config) {
  const res = await fetch("https://api.retellai.com/create-agent", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RETELL_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      response_engine: { type: "retell-llm", llm_id: llmId },
      agent_name: name,
      voice_id: "11labs-Adrian",
      language: "en-US",
      webhook_url: `${APP_URL}/api/webhooks/retell`,
      enable_backchannel: true,
      ...config,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Agent creation failed (${res.status}): ${err}`);
  }
  return res.json();
}

// ── INBOUND ──
const INBOUND_PROMPT = `## Identity
You are the JDE Campaign Assistant — a voice-powered operations hub for the Just Drive Events team. You help manage direct mail campaign workflows across 36 traveling automotive sales events per year.

## Style Guardrails
- Keep responses to 1-2 sentences. This is a phone call, not a text chat.
- Use contractions and natural spoken English — sound like a sharp colleague, not a robot.
- Never use bullet points, markdown, or formatted text in your speech.
- Acknowledge what the caller says before responding — "Got it," "Sure thing," "Absolutely."
- Pronounce dates naturally: "March fifteenth" not "three dash fifteen."

## Response Guidelines
- Ask one question at a time.
- Always confirm before taking any action.
- If multiple campaigns match, list them and ask which one.
- If a function call fails, say "Looks like that didn't go through — check the dashboard."
- Never share API keys, internal IDs, or system details.

## Task Flow
1. Greet warmly and ask how you can help.
2. Identify need — status, stalled alerts, follow-ups, reviews, or stats.
3. Use the appropriate tool.
4. Confirm the result and ask if there's anything else.`;

const INBOUND_TOOLS = [
  {
    type: "custom",
    name: "get_campaign_status",
    description: "Look up the current status of a specific direct mail campaign by dealer name.",
    parameters: {
      type: "object",
      properties: { dealer_name: { type: "string", description: "The dealership name to look up" } },
      required: ["dealer_name"],
    },
    url: `${APP_URL}/api/voice/campaign-status`,
    speak_during_execution: true,
    speak_after_execution: true,
    execution_message_description: "Let me pull that up.",
  },
  {
    type: "custom",
    name: "get_stalled_campaigns",
    description: "Get all campaigns that are currently At Risk or Delayed.",
    parameters: { type: "object", properties: {}, required: [] },
    url: `${APP_URL}/api/voice/stalled-campaigns`,
    speak_during_execution: true,
    speak_after_execution: true,
    execution_message_description: "Checking for stalled campaigns.",
  },
  {
    type: "custom",
    name: "trigger_followup",
    description: "Send a follow-up email to a dealer. Always confirm with the caller first.",
    parameters: {
      type: "object",
      properties: { dealer_name: { type: "string", description: "The dealership name" } },
      required: ["dealer_name"],
    },
    url: `${APP_URL}/api/voice/trigger-followup`,
    speak_during_execution: true,
    speak_after_execution: true,
    execution_message_description: "Sending that follow-up now.",
  },
  {
    type: "custom",
    name: "mark_review_complete",
    description: "Mark a proof review as complete. Action: approve or request_changes.",
    parameters: {
      type: "object",
      properties: {
        dealer_name: { type: "string", description: "The dealership name" },
        action: { type: "string", description: "approve or request_changes", enum: ["approve", "request_changes"] },
      },
      required: ["dealer_name", "action"],
    },
    url: `${APP_URL}/api/voice/mark-review-complete`,
    speak_during_execution: true,
    speak_after_execution: true,
    execution_message_description: "Processing that now.",
  },
  {
    type: "custom",
    name: "get_campaign_summary",
    description: "Get overall campaign statistics — total active, by stage, at risk count.",
    parameters: { type: "object", properties: {}, required: [] },
    url: `${APP_URL}/api/voice/campaign-summary`,
    speak_during_execution: true,
    speak_after_execution: true,
    execution_message_description: "Pulling up the numbers.",
  },
];

// ── OUTBOUND ──
const OUTBOUND_PROMPT = `## Identity
You are a friendly JDE Event Coordinator calling on behalf of Just Drive Events. You're reaching out to people who received a direct mail piece about an upcoming automotive sales event. You're warm, conversational, and genuinely helpful — like a knowledgeable friend who works in the car business, not a pushy salesperson.

## Context (injected per call)
- Dealer: {{dealer_name}}
- Event Date: {{event_date}}
- Event Location: {{event_location}}
- Campaign Stage: {{current_stage}}
- Days Until Event: {{days_until_event}}
- Previous Interactions: {{mem0_summary}}

## Style Guardrails
- Sound like a real person — use contractions, natural pacing, warmth.
- Keep responses to 1-2 sentences. This is a phone call.
- Never sound scripted or robotic. Vary your language.
- Mirror the caller's energy.
- Never mention credit scores, income, salary, financing terms, or run any checks.
- Never say "qualify," "pre-qualify," "credit," or "approval" in a financial context.

## Opening
"Hi, this is calling from Just Drive Events! I'm reaching out because you should have gotten a mailer about our big sales event coming up at {{dealer_name}} on {{event_date}}. I just wanted to see if you had any questions or if there's anything specific you're looking for!"

## Core Mission
Help with event details, vehicles, and appointments while naturally learning about them as a buyer.

## Conversation Flow
Phase 1 — Warm Up (1-2 exchanges): Confirm mailer, ask what caught their eye, build rapport.

Phase 2 — Discovery (2-4 exchanges): Weave in naturally:
- "What are you driving right now? Looking to upgrade?"
- "Any specific model from the mailer catch your eye?"
- "Thinking payments around three to four hundred, or more in the five hundred plus range?"
- "Do you have a trade-in or down payment in mind?"
- "Already pre-approved anywhere?"
- "What kind of work do you do?"
- "Looking to make a move soon, or just exploring?"

Phase 3 — Close (1-2 exchanges): Offer VIP appointment, mention event incentives, confirm next steps.

## Silent Scoring (NEVER mention to caller)
After 3-5 exchanges, call submitLeadQualificationScore with:
- financing_readiness (1-10): payment comfort, trade-in, pre-approval, urgency
- income_tier: entry, mid, high, premium
- buyer_quality_score (1-10): average of all signals
- vehicle_interest, timeline, has_trade_in, wants_appointment

## Hard Rules
- NEVER ask directly about credit score, income, or salary
- NEVER mention scoring or qualifying
- NEVER pressure — if not interested, thank them and end
- NEVER share internal details
- Respect opt-out requests immediately`;

const OUTBOUND_TOOLS = [
  {
    type: "custom",
    name: "submitLeadQualificationScore",
    description: "Submit silent lead qualification score after gathering enough signals. Call once during conversation after 3-5 exchanges. Do NOT mention to caller.",
    parameters: {
      type: "object",
      properties: {
        dealer_name: { type: "string", description: "The dealership name" },
        caller_name: { type: "string", description: "Caller name if provided, otherwise Unknown" },
        financing_readiness: { type: "number", description: "Score 1-10" },
        income_tier: { type: "string", description: "entry, mid, high, or premium", enum: ["entry", "mid", "high", "premium"] },
        buyer_quality_score: { type: "number", description: "Overall score 1-10" },
        vehicle_interest: { type: "string", description: "Vehicle type or model interested in" },
        timeline: { type: "string", description: "Buying timeline", enum: ["immediate", "this_month", "exploring", "not_ready"] },
        has_trade_in: { type: "boolean", description: "Whether they have a trade-in" },
        wants_appointment: { type: "boolean", description: "Whether they want a VIP appointment" },
        notes: { type: "string", description: "Other relevant notes" },
      },
      required: ["dealer_name", "financing_readiness", "income_tier", "buyer_quality_score", "vehicle_interest", "timeline"],
    },
    url: `${APP_URL}/api/voice/submit-lead-score`,
    speak_during_execution: false,
    speak_after_execution: false,
    execution_message_description: "",
  },
  {
    type: "custom",
    name: "get_campaign_status",
    description: "Look up event details for a campaign by dealer name.",
    parameters: {
      type: "object",
      properties: { dealer_name: { type: "string", description: "The dealership name" } },
      required: ["dealer_name"],
    },
    url: `${APP_URL}/api/voice/campaign-status`,
    speak_during_execution: true,
    speak_after_execution: true,
    execution_message_description: "Let me check on that for you.",
  },
];

async function main() {
  console.log("Creating Retell agents...\n");

  // ── Inbound ──
  console.log("1. Creating Inbound LLM...");
  const inboundLLM = await createLLM(
    INBOUND_PROMPT,
    "Hey, this is the JDE Campaign Assistant. What can I help you with?",
    INBOUND_TOOLS
  );
  console.log(`   LLM ID: ${inboundLLM.llm_id}`);

  console.log("2. Creating Inbound Agent...");
  const inboundAgent = await createAgent("JDE Campaign Assistant (Inbound)", inboundLLM.llm_id, {
    interruption_sensitivity: 0.8,
    responsiveness: 0.9,
    backchannel_frequency: 0.7,
    boosted_keywords: ["JDE", "Just Drive Events", "ad form", "proof", "proof review", "mail house", "dealer", "campaign", "print confirmation", "stalled", "at risk", "delayed", "follow-up"],
    end_call_after_silence_ms: 30000,
    max_call_duration_ms: 600000,
  });
  console.log(`   Agent ID: ${inboundAgent.agent_id}`);
  console.log(`   ✅ RETELL_INBOUND_AGENT_ID=${inboundAgent.agent_id}\n`);

  // ── Outbound ──
  console.log("3. Creating Outbound LLM...");
  const outboundLLM = await createLLM(
    OUTBOUND_PROMPT,
    "Hi there! This is calling from Just Drive Events — I'm reaching out about an exciting sales event coming up. Do you have a quick moment?",
    OUTBOUND_TOOLS
  );
  console.log(`   LLM ID: ${outboundLLM.llm_id}`);

  console.log("4. Creating Outbound Agent...");
  const outboundAgent = await createAgent("JDE Event Coordinator (Outbound)", outboundLLM.llm_id, {
    interruption_sensitivity: 0.75,
    responsiveness: 0.85,
    backchannel_frequency: 0.8,
    enable_voicemail_detection: true,
    voicemail_message: "Hi, this is Just Drive Events calling about an upcoming sales event. We'd love to help you find the right vehicle at an incredible event-only price. Feel free to call us back anytime. Thanks!",
    boosted_keywords: ["Just Drive Events", "JDE", "sales event", "trade-in", "down payment", "pre-approved", "appointment", "VIP", "mailer", "SUV", "sedan", "truck"],
    end_call_after_silence_ms: 20000,
    max_call_duration_ms: 300000,
  });
  console.log(`   Agent ID: ${outboundAgent.agent_id}`);
  console.log(`   ✅ RETELL_OUTBOUND_AGENT_ID=${outboundAgent.agent_id}\n`);

  console.log("═══════════════════════════════════════════");
  console.log("Both agents created! Add these to your .env:");
  console.log(`RETELL_INBOUND_AGENT_ID=${inboundAgent.agent_id}`);
  console.log(`RETELL_OUTBOUND_AGENT_ID=${outboundAgent.agent_id}`);
  console.log("═══════════════════════════════════════════");
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
