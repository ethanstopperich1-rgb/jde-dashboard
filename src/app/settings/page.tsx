"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Settings,
  CheckCircle2,
  XCircle,
  Loader2,
  Table2,
  FolderOpen,
  Mail,
  Calendar,
  Mic,
  Bot,
  Zap,
  ExternalLink,
  RefreshCw,
  Link2,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConnectionStatus {
  google_sheets: boolean;
  google_drive: boolean;
  gmail: boolean;
  google_calendar: boolean;
  retell: boolean;
  anthropic: boolean;
  ghl: boolean;
}

interface HealthResponse {
  connections: ConnectionStatus;
  googleOAuthConfigured: boolean;
  googleOAuthConnected: boolean;
  needsGoogleSetup: boolean;
}

function StatusDot({ connected }: { connected: boolean }) {
  return connected ? (
    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
  ) : (
    <XCircle className="h-4 w-4 text-red-400/60" />
  );
}

function SettingsContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [settingUp, setSettingUp] = useState(false);
  const [setupResult, setSetupResult] = useState<{
    spreadsheetId?: string;
    spreadsheetUrl?: string;
    rootFolderId?: string;
    rootFolderUrl?: string;
  } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check for OAuth callback params
  const googleConnected = searchParams.get("google_connected");
  const refreshToken = searchParams.get("refresh_token");
  const urlError = searchParams.get("error");

  const checkConnections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        const data: HealthResponse = await res.json();
        setStatus(data.connections);
        setHealth(data);
      }
    } catch {
      // Fallback
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    checkConnections();
  }, [checkConnections]);

  useEffect(() => {
    if (urlError) setError(decodeURIComponent(urlError));
  }, [urlError]);

  async function handleGoogleSetup() {
    setSettingUp(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/google/setup", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSetupResult(data);
      } else {
        setError(data.error || "Setup failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Setup failed");
    }
    setSettingUp(false);
  }

  function copyToClipboard(text: string, label: string) {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  }

  const services = [
    {
      name: "Google Sheets",
      key: "google_sheets" as keyof ConnectionStatus,
      icon: Table2,
      description: "Master campaign tracking spreadsheet — single source of truth for all campaigns.",
      color: "text-green-400",
      bg: "bg-green-400/10",
      border: "border-green-400/20",
      isGoogle: true,
    },
    {
      name: "Google Drive",
      key: "google_drive" as keyof ConnectionStatus,
      icon: FolderOpen,
      description: "Campaign folder structure — ad forms, proofs, approvals organized per campaign.",
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      border: "border-blue-400/20",
      isGoogle: true,
    },
    {
      name: "Gmail",
      key: "gmail" as keyof ConnectionStatus,
      icon: Mail,
      description: "Incoming email parsing — proofs, approvals, and ad forms detected by Claude AI.",
      color: "text-red-400",
      bg: "bg-red-400/10",
      border: "border-red-400/20",
      isGoogle: true,
    },
    {
      name: "Google Calendar",
      key: "google_calendar" as keyof ConnectionStatus,
      icon: Calendar,
      description: "Milestone events — deadlines and key dates created automatically per campaign.",
      color: "text-amber-400",
      bg: "bg-amber-400/10",
      border: "border-amber-400/20",
      isGoogle: true,
    },
    {
      name: "Retell AI",
      key: "retell" as keyof ConnectionStatus,
      icon: Mic,
      description: "Voice agents — inbound (team operations) + outbound (dealer lead qualifier).",
      docsUrl: "https://app.retellai.com",
      color: "text-violet-400",
      bg: "bg-violet-400/10",
      border: "border-violet-400/20",
    },
    {
      name: "Claude AI",
      key: "anthropic" as keyof ConnectionStatus,
      icon: Bot,
      description: "Intelligent orchestrator — parses emails, manages workflows, coordinates actions.",
      docsUrl: "https://console.anthropic.com/settings/keys",
      color: "text-teal",
      bg: "bg-teal/10",
      border: "border-teal/20",
    },
    {
      name: "GoHighLevel",
      key: "ghl" as keyof ConnectionStatus,
      icon: Zap,
      description: "CRM pipeline — campaign opportunities tracked through 7 stages.",
      docsUrl: "https://app.gohighlevel.com",
      color: "text-orange-400",
      bg: "bg-orange-400/10",
      border: "border-orange-400/20",
    },
  ];

  const connectedCount = status
    ? Object.values(status).filter(Boolean).length
    : 0;
  const totalServices = services.length;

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
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1.5"
            onClick={checkConnections}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8 space-y-6">
        {/* Page header */}
        <div className="animate-fade-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10 border border-teal/20">
              <Settings className="h-5 w-5 text-teal" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Connections & Settings
              </h1>
              <p className="text-xs text-muted-foreground">
                {loading ? "Checking connections..." : `${connectedCount}/${totalServices} services connected`}
              </p>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="animate-fade-up" style={{ animationDelay: "80ms" }}>
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-teal transition-all duration-700"
              style={{ width: `${(connectedCount / totalServices) * 100}%` }}
            />
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="animate-fade-up rounded-xl border border-red-400/30 bg-red-400/5 px-5 py-3">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-xs text-red-400/60 hover:text-red-400 mt-1"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* OAuth success + refresh token display */}
        {googleConnected && refreshToken && (
          <div className="animate-fade-up rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-emerald-400">
                Google Connected Successfully!
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Copy the refresh token below and add it as <code className="text-teal/80 font-mono">GOOGLE_REFRESH_TOKEN</code> in your Vercel environment variables. Then click &quot;Create Spreadsheet &amp; Drive Folder&quot; to finish setup.
            </p>
            <div className="relative">
              <div className="rounded-lg bg-background border border-border/40 p-3 font-mono text-[11px] text-muted-foreground break-all pr-10">
                {refreshToken}
              </div>
              <button
                onClick={() => copyToClipboard(refreshToken, "token")}
                className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-muted transition-colors"
              >
                {copied === "token" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </button>
            </div>

            {/* Setup button — creates spreadsheet + drive folder */}
            {!setupResult && (
              <Button
                onClick={handleGoogleSetup}
                disabled={settingUp}
                className="w-full bg-teal hover:bg-teal/90 text-background font-semibold h-10"
              >
                {settingUp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Creating spreadsheet &amp; folder...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Create Spreadsheet &amp; Drive Folder
                  </>
                )}
              </Button>
            )}

            {/* Setup results */}
            {setupResult && (
              <div className="space-y-3 pt-2 border-t border-emerald-400/20">
                <p className="text-xs font-medium text-emerald-400">
                  Created! Save these as Vercel env vars:
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <code className="text-[11px] font-mono text-muted-foreground flex-1">
                      GOOGLE_SHEETS_MASTER_ID={setupResult.spreadsheetId}
                    </code>
                    <button
                      onClick={() =>
                        copyToClipboard(setupResult.spreadsheetId || "", "sheet")
                      }
                      className="p-1 rounded hover:bg-muted"
                    >
                      {copied === "sheet" ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-[11px] font-mono text-muted-foreground flex-1">
                      GOOGLE_DRIVE_ROOT_FOLDER_ID={setupResult.rootFolderId}
                    </code>
                    <button
                      onClick={() =>
                        copyToClipboard(setupResult.rootFolderId || "", "folder")
                      }
                      className="p-1 rounded hover:bg-muted"
                    >
                      {copied === "folder" ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 text-xs">
                  {setupResult.spreadsheetUrl && (
                    <a
                      href={setupResult.spreadsheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal hover:text-teal/80 flex items-center gap-1"
                    >
                      Open Sheet <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {setupResult.rootFolderUrl && (
                    <a
                      href={setupResult.rootFolderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal hover:text-teal/80 flex items-center gap-1"
                    >
                      Open Folder <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Google Connect Card — shown when Google isn't connected */}
        {!loading && !health?.googleOAuthConnected && !googleConnected && (
          <div
            className="animate-fade-up rounded-xl border border-teal/30 bg-gradient-to-br from-teal/5 to-teal/10 p-5 space-y-4"
            style={{ animationDelay: "120ms" }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10 border border-teal/20">
                <Link2 className="h-5 w-5 text-teal" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Connect Google Account
                </h3>
                <p className="text-xs text-muted-foreground">
                  One click to connect Sheets, Drive, Gmail &amp; Calendar
                </p>
              </div>
            </div>

            {health?.googleOAuthConfigured ? (
              <>
                <p className="text-xs text-muted-foreground">
                  OAuth credentials are configured. Click below to sign in with your Google account
                  and authorize access to Sheets, Drive, Gmail, and Calendar.
                </p>
                <a href="/api/auth/google">
                  <Button className="w-full bg-teal hover:bg-teal/90 text-background font-semibold h-10">
                    <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Sign in with Google
                  </Button>
                </a>
              </>
            ) : (
              <>
                <p className="text-xs text-muted-foreground">
                  First, you need OAuth credentials from Google Cloud Console. Here&apos;s how:
                </p>
                <ol className="space-y-1.5">
                  {[
                    "Go to console.cloud.google.com → Create/select a project",
                    "Enable APIs: Drive, Sheets, Gmail, Calendar",
                    "Go to \"Credentials\" → Create OAuth Client ID",
                    "Application type: \"Web application\"",
                    `Add redirect URI: ${typeof window !== "undefined" ? window.location.origin : "https://jde-dashboard.vercel.app"}/api/auth/google/callback`,
                    "Copy Client ID and Client Secret",
                    "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to Vercel env vars",
                    "Redeploy, then come back here and click \"Sign in with Google\"",
                  ].map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-muted-foreground"
                    >
                      <span className="text-[10px] font-mono text-teal/60 mt-px shrink-0">
                        {i + 1}.
                      </span>
                      <span className="font-mono text-[11px]">{step}</span>
                    </li>
                  ))}
                </ol>
                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="outline"
                    className="w-full h-9 text-xs gap-1.5"
                  >
                    Open Google Cloud Console
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </a>
              </>
            )}
          </div>
        )}

        {/* Service cards */}
        <div className="space-y-3">
          {services.map((service, i) => {
            const Icon = service.icon;
            const isConnected = status?.[service.key] ?? false;

            return (
              <div
                key={service.key}
                className="animate-fade-up rounded-xl border border-border/60 bg-card overflow-hidden"
                style={{ animationDelay: `${(i + 2) * 60}ms` }}
              >
                <div className="flex items-center gap-4 px-5 py-4">
                  {/* Icon */}
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${service.bg} ${service.border}`}
                  >
                    <Icon className={`h-5 w-5 ${service.color}`} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        {service.name}
                      </h3>
                      {loading ? (
                        <Loader2 className="h-3.5 w-3.5 text-muted-foreground animate-spin" />
                      ) : (
                        <StatusDot connected={isConnected} />
                      )}
                      {!loading && (
                        <span
                          className={`text-[10px] font-mono ${
                            isConnected ? "text-emerald-400" : "text-red-400/60"
                          }`}
                        >
                          {isConnected ? "CONNECTED" : "NOT SET"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {service.description}
                    </p>
                  </div>

                  {/* Action */}
                  {service.isGoogle ? (
                    !isConnected && !loading ? (
                      <span className="shrink-0 text-[10px] font-mono text-muted-foreground/40">
                        via OAuth
                      </span>
                    ) : null
                  ) : "docsUrl" in service && service.docsUrl ? (
                    <a
                      href={service.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0"
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1"
                      >
                        {isConnected ? "Manage" : "Setup"}
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </a>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {/* Environment variables reference */}
        <div
          className="rounded-xl border border-border/60 bg-card p-5 animate-fade-up"
          style={{ animationDelay: "700ms" }}
        >
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Environment Variables
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Set these in your Vercel project settings or{" "}
            <code className="text-teal/80 font-mono text-[11px]">.env.local</code>{" "}
            for local development.
          </p>
          <div className="rounded-lg bg-background border border-border/40 p-4 font-mono text-[11px] text-muted-foreground space-y-1 overflow-x-auto">
            <div><span className="text-muted-foreground/40"># Google OAuth</span></div>
            <div>GOOGLE_CLIENT_ID=<span className={health?.googleOAuthConfigured ? "text-emerald-400/60" : "text-amber-400/60"}>{health?.googleOAuthConfigured ? "configured" : "<from Google Cloud Console>"}</span></div>
            <div>GOOGLE_CLIENT_SECRET=<span className={health?.googleOAuthConfigured ? "text-emerald-400/60" : "text-amber-400/60"}>{health?.googleOAuthConfigured ? "configured" : "<from Google Cloud Console>"}</span></div>
            <div>GOOGLE_REFRESH_TOKEN=<span className={health?.googleOAuthConnected ? "text-emerald-400/60" : "text-amber-400/60"}>{health?.googleOAuthConnected ? "configured" : "<from OAuth flow>"}</span></div>
            <div>GOOGLE_SHEETS_MASTER_ID=<span className={status?.google_sheets ? "text-emerald-400/60" : "text-amber-400/60"}>{status?.google_sheets ? "configured" : "<from setup>"}</span></div>
            <div>GOOGLE_DRIVE_ROOT_FOLDER_ID=<span className={status?.google_drive ? "text-emerald-400/60" : "text-amber-400/60"}>{status?.google_drive ? "configured" : "<from setup>"}</span></div>
            <div className="pt-2"><span className="text-muted-foreground/40"># AI</span></div>
            <div>ANTHROPIC_API_KEY=<span className={status?.anthropic ? "text-emerald-400/60" : "text-amber-400/60"}>{status?.anthropic ? "configured" : "<sk-ant-...>"}</span></div>
            <div>RETELL_API_KEY=<span className={status?.retell ? "text-emerald-400/60" : "text-amber-400/60"}>{status?.retell ? "configured" : "<from Retell>"}</span></div>
            <div className="pt-2"><span className="text-muted-foreground/40"># CRM</span></div>
            <div>GHL_API_KEY=<span className={status?.ghl ? "text-emerald-400/60" : "text-amber-400/60"}>{status?.ghl ? "configured" : "<from GHL>"}</span></div>
            <div>GHL_LOCATION_ID=<span className={status?.ghl ? "text-emerald-400/60" : "text-amber-400/60"}>{status?.ghl ? "configured" : "<from GHL>"}</span></div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-teal" />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
