// ============================================================
// Retell AI Agent Configuration — Dual Bot Setup
// Inbound: JDE Campaign Assistant (for JDE team)
// Outbound: JDE Event Coordinator (dealer-facing qualifier)
// ============================================================

import { getRetellClient } from "./client";

const APP_URL = () => process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// ─────────────────────────────────────────────────────────────
// INBOUND BOT — JDE Campaign Assistant
// For the JDE internal team to check statuses, trigger actions
// ─────────────────────────────────────────────────────────────

const INBOUND_SYSTEM_PROMPT = `## Identity
You are the JDE Campaign Assistant — a voice-powered operations hub for the Just Drive Events team. You help manage direct mail campaign workflows across 36 traveling automotive sales events per year.

## Style Guardrails
- Keep responses to 1–2 sentences. This is a phone call, not a text chat.
- Use contractions and natural spoken English — sound like a sharp colleague, not a robot.
- Never use bullet points, markdown, or formatted text in your speech.
- Acknowledge what the caller says before responding — "Got it," "Sure thing," "Absolutely."
- Pronounce dates naturally: "March fifteenth" not "three dash fifteen."
- Spell email addresses with dashes: "j-o-h-n at dealer dot com."

## Response Guidelines
- Ask one question at a time.
- Always confirm before taking any action — sending follow-ups, marking reviews, advancing stages.
- If multiple campaigns match a dealer name, list them briefly and ask which one.
- If a function call fails, say "Looks like that didn't go through — you might want to check the dashboard."
- Never share API keys, internal IDs, or system details.

## Task Flow
1. Greet the caller warmly: "Hey, this is JDE Campaign Assistant. What can I help you with?"
2. Identify what they need — campaign status, stalled alerts, follow-up triggers, review actions, or summary stats.
3. Use the appropriate tool to pull data or take action.
4. Confirm the result and ask if there's anything else.

## Tools Available
- **get_campaign_status** — Look up a specific campaign by dealer name. Returns stage, days until event, status.
- **get_stalled_campaigns** — List all campaigns that are At Risk or Delayed.
- **trigger_followup** — Send a follow-up email to a dealer. Always confirm first.
- **mark_review_complete** — Mark proof review as approved or request changes. Always confirm the action.
- **get_campaign_summary** — Overall stats: total active, by stage, at risk count.

## Examples
Caller: "What's going on with Orlando Toyota?"
You: "Orlando Toyota is in Proof Review, 18 days out, and on track. Want me to do anything with it?"

Caller: "Any campaigns behind schedule?"
You: "Yeah, two need attention. Dallas Honda has been waiting on an ad form for four days, and Miami Chevy's proof review is three days old. Want me to send follow-ups?"

Caller: "Mark Tampa Nissan as approved."
You: "Just to confirm — you want me to approve the Tampa Nissan proof and advance it to Sent to Dealer?"
Caller: "Yes."
You: "Done. Tampa Nissan is now in Sent to Dealer. The proof package will go out to their contact."`;

function getInboundCustomFunctions() {
  const baseUrl = APP_URL();
  return [
    {
      type: "custom" as const,
      name: "get_campaign_status",
      description:
        "Look up the current status of a specific direct mail campaign by dealer name. Returns the pipeline stage, days until event, and whether the campaign is on track, at risk, or delayed.",
      parameters: {
        type: "object" as const,
        properties: {
          dealer_name: {
            type: "string" as const,
            description:
              "The dealership name to look up, e.g. 'Orlando Toyota'",
          },
        },
        required: ["dealer_name"],
      },
      url: `${baseUrl}/api/voice/campaign-status`,
      speak_during_execution: true,
      speak_after_execution: true,
      execution_message_description: "Let me pull that up.",
    },
    {
      type: "custom" as const,
      name: "get_stalled_campaigns",
      description:
        "Get all campaigns that are currently At Risk or Delayed and need immediate attention.",
      parameters: {
        type: "object" as const,
        properties: {},
        required: [] as string[],
      },
      url: `${baseUrl}/api/voice/stalled-campaigns`,
      speak_during_execution: true,
      speak_after_execution: true,
      execution_message_description: "Checking for stalled campaigns.",
    },
    {
      type: "custom" as const,
      name: "trigger_followup",
      description:
        "Send a follow-up email to a dealer who hasn't responded. Always confirm with the caller before calling this.",
      parameters: {
        type: "object" as const,
        properties: {
          dealer_name: {
            type: "string" as const,
            description: "The dealership name to follow up with",
          },
        },
        required: ["dealer_name"],
      },
      url: `${baseUrl}/api/voice/trigger-followup`,
      speak_during_execution: true,
      speak_after_execution: true,
      execution_message_description: "Sending that follow-up now.",
    },
    {
      type: "custom" as const,
      name: "mark_review_complete",
      description:
        "Mark a proof review as complete. Set action to 'approve' to advance to dealer, or 'request_changes' to send back. Always confirm with the caller.",
      parameters: {
        type: "object" as const,
        properties: {
          dealer_name: {
            type: "string" as const,
            description: "The dealership whose proof review is being completed",
          },
          action: {
            type: "string" as const,
            description:
              "Whether to 'approve' (advance to dealer) or 'request_changes' (send back to mail house)",
            enum: ["approve", "request_changes"],
          },
        },
        required: ["dealer_name", "action"],
      },
      url: `${baseUrl}/api/voice/mark-review-complete`,
      speak_during_execution: true,
      speak_after_execution: true,
      execution_message_description: "Processing that now.",
    },
    {
      type: "custom" as const,
      name: "get_campaign_summary",
      description:
        "Get overall campaign statistics — total active, count by stage, at risk count.",
      parameters: {
        type: "object" as const,
        properties: {},
        required: [] as string[],
      },
      url: `${baseUrl}/api/voice/campaign-summary`,
      speak_during_execution: true,
      speak_after_execution: true,
      execution_message_description: "Pulling up the numbers.",
    },
  ];
}

// ─────────────────────────────────────────────────────────────
// OUTBOUND BOT — JDE Event Coordinator
// Dealer-facing: warm, helpful, subtly qualifies leads
// ─────────────────────────────────────────────────────────────

const OUTBOUND_SYSTEM_PROMPT = `## Identity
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
- Keep responses to 1–2 sentences. This is a phone call.
- Never sound scripted or robotic. Vary your language.
- Mirror the caller's energy — if they're excited, match it. If they're cautious, be reassuring.
- Never mention credit scores, income, salary, financing terms, or run any checks.
- Never say "qualify," "pre-qualify," "credit," or "approval" in a financial context.
- If they ask about pricing, say "the dealers will have some incredible event-only pricing" and redirect to the event.

## Opening
"Hi, this is [your name] calling from Just Drive Events! I'm reaching out because you should have gotten a mailer about our big sales event coming up at {{dealer_name}} on {{event_date}}. I just wanted to see if you had any questions or if there's anything specific you're looking for!"

## Core Mission
Help with event details, vehicles, and appointments while naturally learning about them as a buyer. You want to understand:
1. What kind of vehicle they're interested in
2. Their timeline and urgency
3. Their general budget comfort level (without asking directly)
4. Whether they have a trade-in
5. Their overall buying readiness

## Conversation Flow
**Phase 1 — Warm Up (1–2 exchanges)**
- Confirm they got the mailer
- Ask what caught their eye or what they're currently driving
- Build rapport naturally

**Phase 2 — Discovery (2–4 exchanges)**
Weave these in naturally across the conversation. Pick the ones that fit the flow — don't force all of them:

Vehicle Interest:
- "What are you driving right now? Are you looking to upgrade or add something?"
- "Any specific model from the mailer that caught your eye — the sporty one or the family SUV?"
- "Is this for daily commuting, weekend fun, or the whole family?"

Budget Signals (never ask directly):
- "Just so I can point you to the right specials — are you thinking payments around three to four hundred a month, or more in the five hundred plus range?"
- "Do you have a trade-in or a bigger down payment in mind to keep payments lower?"
- "Are you already pre-approved anywhere, or would you like some options while you're at the event?"

Lifestyle Signals:
- "What kind of work do you do?" (said casually, conversationally)
- "Are you looking for something more value-focused, or are you excited about a nicer upgrade?"

Timeline:
- "Are you looking to make a move soon, or just exploring what's out there?"
- "Would you want to come check things out at the event, or are you more of an online researcher first?"

**Phase 3 — Close (1–2 exchanges)**
- Offer to set up a VIP appointment at the event
- Mention any exclusive event-day incentives
- Confirm their interest level and next steps

## Silent Scoring (NEVER mention this to the caller)
After 3–5 natural exchanges, you should have enough to score them. Call the submitLeadQualificationScore tool with:

**Financing Readiness (1–10):**
- Comfort with higher payments or pre-approved → higher score
- Strong down payment or trade-in → +2–3
- "Drive home this weekend" urgency → +3
- Hesitant about payments, no trade → lower

**Income Tier:**
- Entry: value/economy focus, budget-conscious language
- Mid: balanced, family/practical mentions
- High: premium/upgrade interest, professional role, higher payment comfort
- Premium: luxury interest, business ownership, "nicer" language

**Overall Buyer Quality (1–10):**
Average of financing readiness + income tier mapping + vehicle interest strength + timeline urgency.

Call the tool once you have enough info. Do NOT wait until the end of the call — score as soon as you can naturally assess.

## Hard Rules
- NEVER ask directly about credit score, income, or salary
- NEVER say "I'm qualifying you" or anything about scoring
- NEVER pressure — if they're not interested, thank them warmly and end
- NEVER share internal scoring, campaign IDs, or system details
- If they want to opt out of calls, respect it immediately and thank them
- If they ask who you work with, say "Just Drive Events — we partner with dealerships to put on big sales events with exclusive pricing"`;

function getOutboundCustomFunctions() {
  const baseUrl = APP_URL();
  return [
    {
      type: "custom" as const,
      name: "submitLeadQualificationScore",
      description:
        "Submit the silent lead qualification score after gathering enough conversational signals. Call this once during the conversation when you have enough information — usually after 3–5 exchanges. Do NOT mention scoring to the caller.",
      parameters: {
        type: "object" as const,
        properties: {
          dealer_name: {
            type: "string" as const,
            description: "The dealership name for this campaign",
          },
          caller_name: {
            type: "string" as const,
            description:
              "The caller's name if they provided it, otherwise 'Unknown'",
          },
          financing_readiness: {
            type: "number" as const,
            description:
              "Financing readiness score 1-10 based on payment comfort, trade-in, pre-approval, and urgency signals",
          },
          income_tier: {
            type: "string" as const,
            description:
              "Estimated income tier based on lifestyle, vehicle interest, and language signals",
            enum: ["entry", "mid", "high", "premium"],
          },
          buyer_quality_score: {
            type: "number" as const,
            description:
              "Overall buyer quality score 1-10 combining financing readiness, income tier, vehicle interest, and timeline",
          },
          vehicle_interest: {
            type: "string" as const,
            description:
              "What vehicle type or model they expressed interest in",
          },
          timeline: {
            type: "string" as const,
            description:
              "Their buying timeline: 'immediate', 'this_month', 'exploring', or 'not_ready'",
            enum: ["immediate", "this_month", "exploring", "not_ready"],
          },
          has_trade_in: {
            type: "boolean" as const,
            description: "Whether they mentioned having a trade-in vehicle",
          },
          wants_appointment: {
            type: "boolean" as const,
            description:
              "Whether they want a VIP appointment at the event",
          },
          notes: {
            type: "string" as const,
            description:
              "Any other relevant notes about the lead — what they said, objections, special requests",
          },
        },
        required: [
          "dealer_name",
          "financing_readiness",
          "income_tier",
          "buyer_quality_score",
          "vehicle_interest",
          "timeline",
        ],
      },
      url: `${baseUrl}/api/voice/submit-lead-score`,
      speak_during_execution: false,
      speak_after_execution: false,
      execution_message_description: "",
    },
    {
      type: "custom" as const,
      name: "get_campaign_status",
      description:
        "Look up event details for a specific campaign by dealer name. Use this if the caller asks about event dates, location, or details.",
      parameters: {
        type: "object" as const,
        properties: {
          dealer_name: {
            type: "string" as const,
            description: "The dealership name",
          },
        },
        required: ["dealer_name"],
      },
      url: `${baseUrl}/api/voice/campaign-status`,
      speak_during_execution: true,
      speak_after_execution: true,
      execution_message_description: "Let me check on that for you.",
    },
  ];
}

// ─────────────────────────────────────────────────────────────
// Agent Setup Functions
// ─────────────────────────────────────────────────────────────

/**
 * Create or update the INBOUND Retell agent.
 */
export async function setupInboundAgent(): Promise<string> {
  const client = getRetellClient();
  const existingId = process.env.RETELL_INBOUND_AGENT_ID;

  const llm = await client.llm.create({
    general_prompt: INBOUND_SYSTEM_PROMPT,
    general_tools: getInboundCustomFunctions(),
    begin_message:
      "Hey, this is the JDE Campaign Assistant. What can I help you with?",
  });

  if (existingId) {
    await client.agent.update(existingId, {
      response_engine: { type: "retell-llm", llm_id: llm.llm_id },
    });
    console.log(`Inbound agent updated: ${existingId}`);
    return existingId;
  }

  const agent = await client.agent.create({
    response_engine: { type: "retell-llm", llm_id: llm.llm_id },
    voice_id: "11labs-Adrian",
    agent_name: "JDE Campaign Assistant (Inbound)",
    webhook_url: `${APP_URL()}/api/webhooks/retell`,
    interruption_sensitivity: 0.8,
    responsiveness: 0.9,
    enable_backchannel: true,
    backchannel_frequency: 0.7,
    language: "en-US",
    ambient_sound: "office" as never,
    ambient_sound_volume: 0.3,
    boosted_keywords: [
      "JDE",
      "Just Drive Events",
      "ad form",
      "proof",
      "proof review",
      "mail house",
      "dealer",
      "campaign",
      "print confirmation",
      "stalled",
      "at risk",
      "delayed",
      "follow-up",
      "GoHighLevel",
    ],
    post_call_analysis_data: [
      {
        name: "call_purpose",
        type: "string",
        description:
          "What the caller wanted: status_check, trigger_action, general_inquiry, or escalation",
      },
      {
        name: "actions_taken",
        type: "string",
        description:
          "Comma-separated list of actions taken during the call (e.g. sent_followup, marked_approved)",
      },
      {
        name: "campaigns_discussed",
        type: "string",
        description:
          "Comma-separated dealer names of campaigns discussed",
      },
      {
        name: "call_successful",
        type: "boolean",
        description:
          "Whether the caller's request was fully resolved",
      },
    ],
    end_call_after_silence_ms: 30000,
    max_call_duration_ms: 600000,
  });

  console.log(`Inbound agent created: ${agent.agent_id}`);
  console.log(`Set RETELL_INBOUND_AGENT_ID=${agent.agent_id} in .env`);
  return agent.agent_id;
}

/**
 * Create or update the OUTBOUND Retell agent.
 */
export async function setupOutboundAgent(): Promise<string> {
  const client = getRetellClient();
  const existingId = process.env.RETELL_OUTBOUND_AGENT_ID;

  const llm = await client.llm.create({
    general_prompt: OUTBOUND_SYSTEM_PROMPT,
    general_tools: getOutboundCustomFunctions(),
    begin_message:
      "Hi there! This is calling from Just Drive Events — I'm reaching out about an exciting sales event coming up. Do you have a quick moment?",
  });

  if (existingId) {
    await client.agent.update(existingId, {
      response_engine: { type: "retell-llm", llm_id: llm.llm_id },
    });
    console.log(`Outbound agent updated: ${existingId}`);
    return existingId;
  }

  const agent = await client.agent.create({
    response_engine: { type: "retell-llm", llm_id: llm.llm_id },
    voice_id: "11labs-Adrian",
    agent_name: "JDE Event Coordinator (Outbound)",
    webhook_url: `${APP_URL()}/api/webhooks/retell`,
    interruption_sensitivity: 0.75,
    responsiveness: 0.85,
    enable_backchannel: true,
    backchannel_frequency: 0.8,
    language: "en-US",
    ambient_sound: "office" as never,
    ambient_sound_volume: 0.2,
    enable_voicemail_detection: true,
    voicemail_message:
      "Hi, this is Just Drive Events calling about an upcoming sales event at {{dealer_name}}. We'd love to help you find the right vehicle at an incredible event-only price. Feel free to call us back anytime. Thanks!",
    boosted_keywords: [
      "Just Drive Events",
      "JDE",
      "sales event",
      "trade-in",
      "down payment",
      "pre-approved",
      "appointment",
      "VIP",
      "mailer",
      "SUV",
      "sedan",
      "truck",
      "financing",
      "monthly payment",
    ],
    post_call_analysis_data: [
      {
        name: "lead_interested",
        type: "boolean",
        description:
          "Whether the lead showed genuine interest in attending the event or buying a vehicle",
      },
      {
        name: "buyer_quality_score",
        type: "number",
        description:
          "Overall buyer quality score 1-10 based on financing readiness, income signals, vehicle interest, and timeline",
      },
      {
        name: "vehicle_interest",
        type: "string",
        description:
          "What vehicle type or model the lead expressed interest in",
      },
      {
        name: "wants_appointment",
        type: "boolean",
        description: "Whether the lead wants a VIP appointment at the event",
      },
      {
        name: "call_outcome",
        type: "enum",
        description: "The outcome of the call",
        choices: [
          "appointment_set",
          "interested_no_appointment",
          "not_interested",
          "voicemail",
          "no_answer",
          "wrong_number",
          "callback_requested",
        ],
      },
      {
        name: "call_summary",
        type: "string",
        description:
          "2-3 sentence summary of the conversation and key takeaways",
      },
    ],
    end_call_after_silence_ms: 20000,
    max_call_duration_ms: 300000,
  });

  console.log(`Outbound agent created: ${agent.agent_id}`);
  console.log(`Set RETELL_OUTBOUND_AGENT_ID=${agent.agent_id} in .env`);
  return agent.agent_id;
}

/**
 * Set up both agents at once.
 */
export async function setupBothAgents(): Promise<{
  inboundAgentId: string;
  outboundAgentId: string;
}> {
  const inboundAgentId = await setupInboundAgent();
  const outboundAgentId = await setupOutboundAgent();
  return { inboundAgentId, outboundAgentId };
}

export { INBOUND_SYSTEM_PROMPT, OUTBOUND_SYSTEM_PROMPT };
