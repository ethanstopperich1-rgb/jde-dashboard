"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  Users,
  Building2,
  Mail,
  BarChart3,
  Settings,
  Mic,
  ChevronDown,
  Zap,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/events", label: "Events", icon: Calendar },
  { href: "/teams", label: "Teams", icon: Users },
  { href: "/dealerships", label: "Dealerships", icon: Building2 },
  { href: "/campaigns", label: "Campaigns", icon: Mail },
  { href: "/reports", label: "Reports", icon: BarChart3 },
] as const;

export function NavBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1520px] items-center justify-between px-5">
        {/* Left — Logo */}
        <Link href="/events" className="flex items-center gap-3 shrink-0">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-teal/20 to-teal/5 border border-teal/20">
            <Zap className="h-4.5 w-4.5 text-teal" />
            <div className="absolute -top-px -right-px h-2 w-2 rounded-full bg-teal animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-[13px] font-bold tracking-tight text-foreground leading-none">
              Just Drive Events
            </span>
            <span className="text-[10px] text-muted-foreground tracking-wide font-medium">
              Dashboard
            </span>
          </div>
        </Link>

        {/* Center — Navigation */}
        <nav className="hidden md:flex items-center gap-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`
                  relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-200
                  ${
                    isActive
                      ? "text-teal bg-teal/[0.08]"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/[0.03]"
                  }
                `}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-teal" : ""}`} />
                {label}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[calc(50%+7px)] h-[2px] w-8 rounded-full bg-teal" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right — Settings + User */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Link href="/agents">
            <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.03] transition-colors">
              <Mic className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Voice</span>
            </button>
          </Link>
          <Link href="/settings">
            <button className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.03] transition-colors">
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Settings</span>
            </button>
          </Link>
          <div className="ml-2 h-6 w-px bg-border/60" />
          <button className="ml-2 flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/[0.03] transition-colors">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-teal/30 to-emerald-500/20 border border-teal/20">
              <span className="text-[11px] font-bold text-teal">MS</span>
            </div>
            <span className="hidden lg:block text-[12px] font-medium text-foreground">
              Mike S.
            </span>
            <ChevronDown className="hidden lg:block h-3 w-3 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="flex md:hidden items-center gap-0.5 px-4 pb-2 overflow-x-auto scrollbar-none">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium whitespace-nowrap transition-colors
                ${
                  isActive
                    ? "text-teal bg-teal/[0.08]"
                    : "text-muted-foreground"
                }
              `}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
