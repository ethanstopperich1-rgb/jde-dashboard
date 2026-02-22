"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mic,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  Bot,
  CheckCircle2,
  Shield,
  Zap,
  Volume2,
  Clock,
  MessageSquare,
  Target,
  Users,
  ExternalLink,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="inline-flex items-center gap-1 text-[10px] font-mono text-muted-foreground hover:text-foreground transition-colors"
    >
      {copied ? (
        <Check className="h-3 w-3 text-emerald-400" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
      {text}
    </button>
  );
}

export default function AgentsPage() {
  const [testingInbound, setTestingInbound] = useState(false);
  const [testingOutbound, setTestingOutbound] = useState(false);

  const inboundAgentId = "agent_ed62a4aa8b19caff51ca073457";
  const outboundAgentId = "agent_2425d49a7f23d7448dbf4cde91";

  async function testAgent(type: "inbound" | "outbound") {
    if (type === "inbound") {
      setTestingInbound(true);
      try {
        const res = await fetch("/api/retell/inbound", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ from_number: "+15551234567" }),
        });
        const data = await res.json();
        alert(
          `Inbound agent responding:\nAgent ID: ${data.agent_id}\nDealer: ${data.retell_llm_dynamic_variables?.dealer_name || "N/A"}\nStage: ${data.retell_llm_dynamic_variables?.current_stage || "N/A"}`
        );
      } catch {
        alert("Test failed — check server logs.");
      }
      setTestingInbound(false);
    } else {
      setTestingOutbound(true);
      alert(
        "Outbound calls require a phone number and campaign ID. Use the dashboard action buttons or the API directly."
      );
      setTestingOutbound(false);
    }
  }

  const agents = [
    {
      name: "JDE Campaign Assistant",
      type: "Inbound" as const,
      agentId: inboundAgentId,
      icon: PhoneIncoming,
      color: "text-teal",
      bg: "bg-teal/10",
      border: "border-teal/20",
      accent: "teal",
      description:
        "Internal team operations bot. Check campaign statuses, trigger follow-ups, mark reviews, and get pipeline summaries — all by voice.",
      voiceId: "11labs-Adrian",
      capabilities: [
        {
          icon: Target,
          label: "Campaign Status",
          detail: "Look up any campaign by dealer name",
        },
        {
          icon: Shield,
          label: "Stalled Alerts",
          detail: "List all at-risk and delayed campaigns",
        },
        {
          icon: MessageSquare,
          label: "Follow-Up Trigger",
          detail: "Send follow-up emails to dealers by voice command",
        },
        {
          icon: CheckCircle2,
          label: "Review Actions",
          detail: "Approve proofs or request changes",
        },
        {
          icon: Zap,
          label: "Pipeline Summary",
          detail: "Total active, by stage, at-risk count",
        },
      ],
      stats: {
        interruption: "0.8",
        responsiveness: "0.9",
        silenceTimeout: "30s",
        maxDuration: "10 min",
      },
      tools: [
        "get_campaign_status",
        "get_stalled_campaigns",
        "trigger_followup",
        "mark_review_complete",
        "get_campaign_summary",
      ],
      testing: testingInbound,
      onTest: () => testAgent("inbound"),
    },
    {
      name: "JDE Event Coordinator",
      type: "Outbound" as const,
      agentId: outboundAgentId,
      icon: PhoneOutgoing,
      color: "text-violet-400",
      bg: "bg-violet-400/10",
      border: "border-violet-400/20",
      accent: "violet",
      description:
        "Dealer-facing lead qualifier. Calls people who received direct mail pieces, builds rapport, discovers buying intent, and silently scores leads — without them knowing.",
      voiceId: "11labs-Adrian",
      capabilities: [
        {
          icon: Users,
          label: "Lead Discovery",
          detail: "Vehicle interest, timeline, trade-in, budget signals",
        },
        {
          icon: Target,
          label: "Silent Scoring",
          detail: "1-10 buyer quality score, income tier, financing readiness",
        },
        {
          icon: MessageSquare,
          label: "Natural Conversation",
          detail: "Warm, non-pushy approach with voicemail detection",
        },
        {
          icon: Zap,
          label: "VIP Appointments",
          detail: "Book event-day appointments for qualified leads",
        },
        {
          icon: Volume2,
          label: "Post-Call Analysis",
          detail: "Auto-summarize call outcome, interest level, and next steps",
        },
      ],
      stats: {
        interruption: "0.75",
        responsiveness: "0.85",
        silenceTimeout: "20s",
        maxDuration: "5 min",
      },
      tools: ["submitLeadQualificationScore", "get_campaign_status"],
      testing: testingOutbound,
      onTest: () => testAgent("outbound"),
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <a
            href="https://app.retellai.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              Open Retell Console
              <ExternalLink className="h-3 w-3" />
            </Button>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
        {/* Page header */}
        <div className="animate-fade-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 border border-violet-500/20">
              <Mic className="h-5 w-5 text-violet-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Voice Agents
              </h1>
              <p className="text-xs text-muted-foreground">
                2 Retell AI agents — inbound operations + outbound lead qualifier
              </p>
            </div>
          </div>
        </div>

        {/* Agent cards */}
        <div className="space-y-5">
          {agents.map((agent, idx) => {
            const Icon = agent.icon;

            return (
              <div
                key={agent.type}
                className={`rounded-xl border ${agent.border} bg-card overflow-hidden animate-fade-up`}
                style={{ animationDelay: `${(idx + 1) * 100}ms` }}
              >
                {/* Agent header */}
                <div className="px-6 py-5 border-b border-border/40">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${agent.bg} border ${agent.border}`}
                    >
                      <Icon className={`h-6 w-6 ${agent.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-base font-bold text-foreground">
                          {agent.name}
                        </h2>
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-semibold ${
                            agent.type === "Inbound"
                              ? "bg-teal/10 text-teal border-teal/20"
                              : "bg-violet-500/10 text-violet-400 border-violet-500/20"
                          }`}
                        >
                          {agent.type}
                        </Badge>
                        <div className="flex items-center gap-1 ml-auto">
                          <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span className="text-[10px] font-mono text-emerald-400">
                            ACTIVE
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {agent.description}
                      </p>
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-1.5">
                          <Bot className="h-3 w-3 text-muted-foreground/60" />
                          <CopyButton text={agent.agentId} />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Volume2 className="h-3 w-3 text-muted-foreground/60" />
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {agent.voiceId}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Capabilities */}
                <div className="px-6 py-4 border-b border-border/40">
                  <h3 className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-3">
                    Capabilities
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {agent.capabilities.map((cap) => {
                      const CapIcon = cap.icon;
                      return (
                        <div
                          key={cap.label}
                          className="flex items-start gap-2.5 rounded-lg bg-surface px-3 py-2.5"
                        >
                          <CapIcon
                            className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${agent.color} opacity-60`}
                          />
                          <div>
                            <div className="text-xs font-medium text-foreground">
                              {cap.label}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {cap.detail}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Stats + Tools row */}
                <div className="px-6 py-4 flex flex-col sm:flex-row gap-4">
                  {/* Stats */}
                  <div className="flex-1">
                    <h3 className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
                      Configuration
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {
                          label: "Interruption",
                          value: agent.stats.interruption,
                          icon: Mic,
                        },
                        {
                          label: "Responsiveness",
                          value: agent.stats.responsiveness,
                          icon: Zap,
                        },
                        {
                          label: "Silence Timeout",
                          value: agent.stats.silenceTimeout,
                          icon: Clock,
                        },
                        {
                          label: "Max Duration",
                          value: agent.stats.maxDuration,
                          icon: Phone,
                        },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="flex items-center gap-2 text-xs"
                        >
                          <stat.icon className="h-3 w-3 text-muted-foreground/40" />
                          <span className="text-muted-foreground">
                            {stat.label}:
                          </span>
                          <span className="font-mono text-foreground">
                            {stat.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tools */}
                  <div className="flex-1">
                    <h3 className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
                      Custom Functions ({agent.tools.length})
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {agent.tools.map((tool) => (
                        <span
                          key={tool}
                          className="inline-flex items-center rounded-md bg-surface border border-border/40 px-2 py-1 text-[10px] font-mono text-muted-foreground"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-6 py-3 border-t border-border/40 bg-surface flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">
                    Webhook:{" "}
                    <code className="font-mono text-muted-foreground/60">
                      /api/webhooks/retell
                    </code>
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className={`h-8 text-xs gap-1.5 ${agent.color} hover:${agent.bg}`}
                    onClick={agent.onTest}
                    disabled={agent.testing}
                  >
                    {agent.testing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Phone className="h-3.5 w-3.5" />
                    )}
                    Test {agent.type}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Webhook endpoints reference */}
        <div
          className="rounded-xl border border-border/60 bg-card p-5 animate-fade-up"
          style={{ animationDelay: "400ms" }}
        >
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Voice API Endpoints
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            These endpoints are called by Retell as custom functions during
            voice calls.
          </p>
          <div className="rounded-lg bg-background border border-border/40 p-4 font-mono text-[11px] text-muted-foreground space-y-1 overflow-x-auto">
            <div>
              <span className="text-emerald-400/80">POST</span>{" "}
              /api/voice/campaign-status{" "}
              <span className="text-muted-foreground/40">
                — look up campaign by dealer
              </span>
            </div>
            <div>
              <span className="text-emerald-400/80">POST</span>{" "}
              /api/voice/stalled-campaigns{" "}
              <span className="text-muted-foreground/40">
                — list at-risk campaigns
              </span>
            </div>
            <div>
              <span className="text-emerald-400/80">POST</span>{" "}
              /api/voice/trigger-followup{" "}
              <span className="text-muted-foreground/40">
                — send follow-up email
              </span>
            </div>
            <div>
              <span className="text-emerald-400/80">POST</span>{" "}
              /api/voice/mark-review-complete{" "}
              <span className="text-muted-foreground/40">
                — approve/reject proof
              </span>
            </div>
            <div>
              <span className="text-emerald-400/80">POST</span>{" "}
              /api/voice/campaign-summary{" "}
              <span className="text-muted-foreground/40">
                — pipeline stats
              </span>
            </div>
            <div>
              <span className="text-amber-400/80">POST</span>{" "}
              /api/voice/submit-lead-score{" "}
              <span className="text-muted-foreground/40">
                — silent lead qualification
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
