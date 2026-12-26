
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export default function AttackAnalysis() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentDate, setCurrentDate] = useState(null);

  // Set current date after the component mounts in the browser.
  useEffect(() => {
    const timeout = setTimeout(() => setCurrentDate(new Date()), 0);
    return () => clearTimeout(timeout);
  }, []);

  const loadEvents = useCallback(async () => {
    try {
      const response = await fetch("/api/events");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load analytics");
      }

      setEvents(Array.isArray(result.events) ? result.events : []);
      setError("");
    } catch (err) {
      setError(err.message || "Database connection failed");
    } finally {
      setLoading(false);
    }
  }, []);

  // Automatically refresh every 10 seconds.
  useEffect(() => {
    const initialLoad = setTimeout(loadEvents, 0);
    const interval = setInterval(loadEvents, 10000);

    return () => {
      clearTimeout(initialLoad);
      clearInterval(interval);
    };
  }, [loadEvents]);

  const analytics = useMemo(() => {
    const sqlInjection = events.filter((event) =>
      (event.threat_type || "").toLowerCase().includes("sql injection")
    ).length;

    const bruteForce = events.filter((event) =>
      (event.threat_type || "").toLowerCase().includes("brute force")
    ).length;

    const severities = [
      { name: "Critical", key: "critical", color: "bg-red-400" },
      { name: "High", key: "high", color: "bg-orange-400" },
      { name: "Medium", key: "medium", color: "bg-yellow-400" },
      { name: "Low", key: "low", color: "bg-emerald-400" },
    ].map((item) => ({
      ...item,
      count: events.filter((event) => event.severity === item.key).length,
    }));

    // Count events by source IP.
    const ipCounts = {};

    events.forEach((event) => {
      const ip = event.source_ip || "Unknown";
      ipCounts[ip] = (ipCounts[ip] || 0) + 1;
    });

    const topIps = Object.entries(ipCounts)
      .map(([ip, count]) => ({ ip, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Calculate the last seven calendar days after browser mount.
    const lastSevenDays = currentDate
      ? Array.from({ length: 7 }, (_, index) => {
          const date = new Date(currentDate);
          date.setHours(0, 0, 0, 0);
          date.setDate(date.getDate() - (6 - index));

          const nextDate = new Date(date);
          nextDate.setDate(nextDate.getDate() + 1);

          const count = events.filter((event) => {
            const detectedAt = new Date(event.detected_at);
            return detectedAt >= date && detectedAt < nextDate;
          }).length;

          return {
            label: date.toLocaleDateString("en", {
              weekday: "short",
              day: "numeric",
            }),
            count,
          };
        })
      : [];

    return {
      sqlInjection,
      bruteForce,
      severities,
      topIps,
      lastSevenDays,
    };
  }, [events, currentDate]);

  const maxAttack = Math.max(
    analytics.sqlInjection,
    analytics.bruteForce,
    1
  );

  const maxSeverity = Math.max(
    ...analytics.severities.map((item) => item.count),
    1
  );

  const maxIp = Math.max(
    ...analytics.topIps.map((item) => item.count),
    1
  );

  const maxDaily = Math.max(
    ...analytics.lastSevenDays.map((item) => item.count),
    1
  );

  const summaryCards = [
    {
      label: "TOTAL ATTACKS",
      value: events.length,
      color: "text-cyan-300",
      icon: "◈",
    },
    {
      label: "SQL INJECTION",
      value: analytics.sqlInjection,
      color: "text-red-400",
      icon: "⌘",
    },
    {
      label: "BRUTE FORCE",
      value: analytics.bruteForce,
      color: "text-orange-400",
      icon: "⚠",
    },
    {
      label: "UNIQUE SOURCE IPS",
      value: new Set(events.map((e) => e.source_ip).filter(Boolean)).size,
      color: "text-violet-400",
      icon: "◎",
    },
  ];

  const attackTypes = [
    {
      label: "SQL Injection",
      count: analytics.sqlInjection,
      color: "bg-red-400",
    },
    {
      label: "Brute Force",
      count: analytics.bruteForce,
      color: "bg-orange-400",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-cyan-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
            SECURITY OPERATIONS / DATA ANALYTICS
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">
            Attack <span className="text-cyan-400">Analytics</span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Analyze detected attacks, severity levels and source IP activity.
          </p>
        </div>

        <button
          onClick={loadEvents}
          disabled={loading}
          className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-5 py-3 text-xs font-bold tracking-wider text-cyan-300 transition hover:bg-cyan-400/20 disabled:opacity-50"
        >
          {loading ? "LOADING..." : "↻ REFRESH ANALYTICS"}
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          ⚠ {error}
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => (
          <div
            key={item.label}
            className="group relative overflow-hidden rounded-2xl border border-cyan-500/10 bg-[#0b1424] p-5 transition hover:border-cyan-400/30"
          >
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-cyan-400/4 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.15em] text-slate-500">
                {item.label}
              </p>
              <span className={`text-xl ${item.color}`}>
                {item.icon}
              </span>
            </div>

            <p className={`relative mt-4 text-3xl font-black ${item.color}`}>
              {loading ? "..." : item.value}
            </p>

            <p className="relative mt-2 text-[10px] text-slate-600">
              DETECTED SECURITY EVENTS
            </p>
          </div>
        ))}
      </section>

      {/* Attack Type Comparison */}
      <section className="rounded-2xl border border-cyan-500/10 bg-[#0b1424] p-6">
        <div className="mb-7">
          <div className="flex items-center gap-2">
            <span className="text-cyan-400">◈</span>
            <h2 className="text-sm font-bold text-white">
              Attack Type Comparison
            </h2>
          </div>

          <p className="mt-2 text-[10px] text-slate-500">
            DETECTED ATTACKS BY CATEGORY
          </p>
        </div>

        <div className="space-y-7">
          {attackTypes.map((item) => (
            <div key={item.label}>
              <div className="mb-3 flex justify-between text-xs">
                <span className="font-medium text-slate-300">
                  {item.label}
                </span>
                <span className="font-bold text-slate-400">
                  {loading ? "..." : item.count}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/6">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                  style={{
                    width: `${(item.count / maxAttack) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Severity and IP Analysis */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Severity */}
        <div className="rounded-2xl border border-cyan-500/10 bg-[#0b1424] p-6">
          <div className="flex items-center gap-2">
            <span className="text-cyan-400">⚠</span>
            <h2 className="text-sm font-bold text-white">
              Severity Distribution
            </h2>
          </div>

          <p className="mt-2 text-[10px] text-slate-500">
            CLASSIFICATION OF SECURITY EVENTS
          </p>

          <div className="mt-8 space-y-6">
            {analytics.severities.map((item) => (
              <div key={item.key}>
                <div className="mb-3 flex justify-between text-xs">
                  <span className="text-slate-300">{item.name}</span>
                  <span className="font-bold text-slate-400">
                    {loading ? "..." : item.count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/6">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                    style={{
                      width: `${(item.count / maxSeverity) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Source IPs */}
        <div className="rounded-2xl border border-cyan-500/10 bg-[#0b1424] p-6">
          <div className="flex items-center gap-2">
            <span className="text-cyan-400">◎</span>
            <h2 className="text-sm font-bold text-white">
              Top Source IPs
            </h2>
          </div>

          <p className="mt-2 text-[10px] text-slate-500">
            IP ADDRESSES ASSOCIATED WITH DETECTED EVENTS
          </p>

          <div className="mt-8 space-y-6">
            {analytics.topIps.length === 0 ? (
              <p className="text-xs text-slate-500">
                No source IP data available.
              </p>
            ) : (
              analytics.topIps.map((item) => (
                <div key={item.ip}>
                  <div className="mb-3 flex justify-between gap-3 text-xs">
                    <span className="font-mono text-cyan-300/80">
                      {item.ip}
                    </span>
                    <span className="whitespace-nowrap text-slate-400">
                      {item.count} events
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/6">
                    <div
                      className="h-full rounded-full bg-cyan-400 transition-all duration-700"
                      style={{
                        width: `${(item.count / maxIp) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Seven-Day Activity */}
      <section className="rounded-2xl border border-cyan-500/10 bg-[#0b1424] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-cyan-400">▥</span>
              <h2 className="text-sm font-bold text-white">
                Recent Attack Activity
              </h2>
            </div>

            <p className="mt-2 text-[10px] text-slate-500">
              DETECTED EVENTS / LAST SEVEN CALENDAR DAYS
            </p>
          </div>

          <span className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 text-[9px] font-bold text-cyan-300">
            7-DAY OVERVIEW
          </span>
        </div>

        <div className="mt-8 grid grid-cols-7 gap-2 sm:gap-4">
          {analytics.lastSevenDays.map((day) => (
            <div
              key={day.label}
              className="flex min-w-0 flex-col items-center gap-3"
            >
              <span className="text-xs font-bold text-slate-300">
                {loading ? "..." : day.count}
              </span>

              <div className="flex h-36 w-full items-end justify-center rounded-lg border border-white/4 bg-white/2.5 p-2">
                <div
                  className="w-full max-w-8 rounded-t-md bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)] transition-all duration-700"
                  style={{
                    height: `${(day.count / maxDaily) * 100}%`,
                    minHeight: day.count > 0 ? "5px" : "0px",
                  }}
                />
              </div>

              <span className="text-[9px] text-center text-slate-500 sm:text-xs">
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <div className="border-t border-cyan-500/10 pt-4 text-center text-[9px] tracking-wider text-slate-600">
        CLOUDSENTRY // SECURITY ANALYTICS ENGINE
      </div>
    </div>
  );
}
