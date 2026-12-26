
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const navigationGroups = [
  {
    title: "COMMAND CENTER",
    items: [
      { name: "Dashboard", href: "/", icon: "▦" },
      { name: "Threat Monitoring", href: "/threat-monitor", icon: "◉" },
      { name: "Attack Analytics", href: "/attack-analysis", icon: "▥" },
    ],
  },
  {
    title: "SECURITY OPERATIONS",
    items: [
      { name: "Security Logs", href: null, icon: "▤", soon: true },
      { name: "Threat Intelligence", href: null, icon: "⌘", soon: true },
      { name: "Security Alerts", href: null, icon: "♢", soon: true },
      { name: "Attack Simulator", href: null, icon: "⌁", soon: true },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { name: "Settings", href: null, icon: "⚙", soon: true },
      { name: "Documentation", href: null, icon: "ⓘ", soon: true },
    ],
  },
];

function SidebarContent({ collapsed, onNavigate, onLogout }) {
  const pathname = usePathname();

  return (
    <>
      <div className="flex h-20 items-center gap-3 border-b border-cyan-500/10 px-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-400/10 text-xl text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.15)]">
          ◈
        </div>

        {!collapsed && (
          <div className="min-w-0">
            <h1 className="text-lg font-black tracking-wide text-white">
              CLOUD<span className="text-cyan-400">SENTRY</span>
            </h1>
            <p className="text-[9px] tracking-[0.25em] text-slate-500">
              SECURITY COMMAND
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-3 px-3 text-[9px] font-bold tracking-[0.2em] text-slate-600">
                {group.title}
              </p>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const active = item.href === pathname;

                const content = (
                  <>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg">
                      {item.icon}
                    </span>

                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left">{item.name}</span>
                        {item.soon ? (
                          <span className="text-[8px] uppercase tracking-wider text-slate-600">
                            Soon
                          </span>
                        ) : active ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee]" />
                        ) : null}
                      </>
                    )}
                  </>
                );

                const className = `group flex w-full items-center gap-2 rounded-xl px-2 py-2 text-xs transition-all ${
                  active
                    ? "border border-cyan-400/20 bg-cyan-400/10 text-cyan-300 shadow-[inset_2px_0_0_#22d3ee,0_0_18px_rgba(34,211,238,0.05)]"
                    : item.soon
                      ? "cursor-not-allowed text-slate-600"
                      : "text-slate-400 hover:bg-white/4 hover:text-cyan-200"
                }`;

                return item.href ? (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={collapsed ? item.name : undefined}
                    onClick={onNavigate}
                    className={className}
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    key={item.name}
                    title={collapsed ? `${item.name} — Coming soon` : undefined}
                    className={className}
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-cyan-500/10 p-3">
        <div className="mb-2 flex items-center gap-3 rounded-xl bg-white/3 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10 text-sm text-cyan-300">
            A
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                Administrator
              </p>
              <p className="text-[10px] text-slate-500">
                Security Operations
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onLogout}
          title={collapsed ? "Logout" : undefined}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center text-lg">
            ⇥
          </span>

          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </>
  );
}

export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [systemStatus, setSystemStatus] = useState("checking");

  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    }
  };

  useEffect(() => {
    let isMounted = true;

    const checkSystemHealth = async () => {
      try {
        const response = await fetch("/api/health", {
          cache: "no-store",
        });

        const data = await response.json();

        if (isMounted) {
          setSystemStatus(
            response.ok && data.success && data.database === "connected"
              ? "online"
              : "offline"
          );
        }
      } catch {
        if (isMounted) {
          setSystemStatus("offline");
        }
      }
    };

    checkSystemHealth();

    const interval = setInterval(checkSystemHealth, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const statusConfig = {
    checking: {
      label: "CHECKING",
      color: "border-amber-400/20 bg-amber-400/5 text-amber-300",
      dot: "bg-amber-400 animate-pulse",
    },
    online: {
      label: "SYSTEM ONLINE",
      color: "border-emerald-400/20 bg-emerald-400/5 text-emerald-300",
      dot: "bg-emerald-400 animate-pulse",
    },
    offline: {
      label: "SYSTEM OFFLINE",
      color: "border-red-400/20 bg-red-400/5 text-red-300",
      dot: "bg-red-400",
    },
  };

  const currentStatus = statusConfig[systemStatus];

  const pageNames = {
    "/": "Dashboard",
    "/threat-monitor": "Threat Monitoring",
    "/attack-analysis": "Attack Analytics",
  };

  // Login and unauthorized pages should not display the dashboard layout.
  if (pathname === "/login" || pathname === "/unauthorized") {
    return children;
  }

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-cyan-500/10 bg-[#080f1d] transition-all duration-300 md:flex ${
            collapsed ? "w-20.5" : "w-65"
          }`}
        >
          <SidebarContent
            collapsed={collapsed}
            onLogout={handleLogout}
          />

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-24 flex h-7 w-7 items-center justify-center rounded-full border border-cyan-400/30 bg-[#0b1728] text-cyan-300 shadow-lg hover:bg-cyan-400/10"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "›" : "‹"}
          </button>
        </aside>

        {/* Mobile Sidebar */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            <aside className="relative flex h-full w-70 flex-col border-r border-cyan-500/20 bg-[#080f1d]">
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-4 top-6 z-10 text-xl text-slate-400"
                aria-label="Close menu"
              >
                ✕
              </button>

              <SidebarContent
                collapsed={false}
                onNavigate={() => setMobileOpen(false)}
                onLogout={handleLogout}
              />
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div
          className={`flex min-h-screen min-w-0 flex-1 flex-col transition-all duration-300 ${
            collapsed ? "md:ml-20.5" : "md:ml-65"
          }`}
        >
          <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-3 border-b border-cyan-500/10 bg-[#080f1d]/95 px-4 backdrop-blur-xl md:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-cyan-300 md:hidden"
                aria-label="Open navigation"
              >
                ☰
              </button>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  {pageNames[pathname] || "Security Workspace"}
                </p>

                <p className="hidden text-[9px] tracking-[0.18em] text-slate-500 sm:block">
                  CLOUD SECURITY / OPERATIONS
                </p>
              </div>
            </div>

            <div className="hidden max-w-xs flex-1 lg:block">
              <div className="flex items-center gap-2 rounded-lg border border-slate-700/70 bg-[#0d1728] px-3 py-2 focus-within:border-cyan-400/50">
                <span className="text-slate-500">⌕</span>

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search navigation..."
                  className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-600"
                />

                <span className="text-[9px] text-slate-600">MENU</span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div
                title="Live Supabase database connectivity"
                className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 sm:flex ${currentStatus.color}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${currentStatus.dot}`} />

                <span className="text-[9px] font-bold tracking-wider">
                  {currentStatus.label}
                </span>
              </div>

              <div
                title="Administrator profile"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10 text-sm font-bold text-cyan-300"
              >
                A
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 md:p-7">
            {children}
          </main>

          <footer className="border-t border-cyan-500/10 px-5 py-4 text-center text-[9px] tracking-wider text-slate-600">
            CLOUDSENTRY // CLOUD-BASED INTRUSION DETECTION & THREAT MONITORING
          </footer>
        </div>
      </div>
    </div>
  );
}
