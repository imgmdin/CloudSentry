
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = useCallback(async () => {
    try {
      const response = await fetch("/api/events");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load events.");
      }

      setEvents(data.events || []);
      setError("");
    } catch (err) {
      setError(err.message || "Database connection failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = setTimeout(loadEvents, 0);
    const interval = setInterval(loadEvents, 10000);
    return () => {
      clearTimeout(initialLoad);
      clearInterval(interval);
    };
  }, [loadEvents]);

  const count = (severity) =>
    events.filter(
      (event) => event.severity?.toLowerCase() === severity
    ).length;

  const stats = [
    { title: "Total Threats", value: events.length, icon: "◈", color: "text-cyan-300" },
    { title: "Critical Threats", value: count("critical"), icon: "⚠", color: "text-red-400" },
    { title: "High Threats", value: count("high"), icon: "◉", color: "text-orange-400" },
    { title: "Medium Threats", value: count("medium"), icon: "◇", color: "text-yellow-400" },
  ];

  const severityColors = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-emerald-500",
  };

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-linear-to-br from-[#0d243b] via-[#0a1528] to-[#080f1d] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative">
          <p className="text-[10px] font-bold tracking-[0.3em] text-cyan-400">
            SECURITY OPERATIONS CENTER
          </p>

          <h1 className="mt-3 text-2xl font-black text-white md:text-4xl">
            Threat Intelligence <span className="text-cyan-400">Overview</span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Monitor recorded security events, review suspicious activity,
            and analyze detected threats across your CloudSentry environment.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-[10px] font-bold text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              DETECTION ENGINE ACTIVE
            </span>

            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 text-[10px] text-cyan-300">
              AUTO REFRESH: 10 SEC
            </span>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <div
            key={stat.title}
            className="group rounded-xl border border-slate-800 bg-[#0b1424] p-5 transition hover:border-cyan-400/30 hover:bg-[#0d1b2e]"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400">{stat.title}</p>
              <span className={`text-xl ${stat.color}`}>{stat.icon}</span>
            </div>

            <p className={`mt-4 text-3xl font-black ${stat.color}`}>
              {loading ? "..." : stat.value}
            </p>

            <p className="mt-2 text-[10px] tracking-wider text-slate-600">
              RECORDED SECURITY EVENTS
            </p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0b1424] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              THREAT DISTRIBUTION
            </h2>
            <span className="text-[9px] tracking-wider text-slate-500">
              BY SEVERITY
            </span>
          </div>

          {["critical", "high", "medium", "low"].map((severity) => {
            const value = count(severity);
            const percentage =
              events.length > 0 ? (value / events.length) * 100 : 0;

            return (
              <div key={severity} className="mb-5">
                <div className="mb-2 flex justify-between text-xs">
                  <span className="capitalize text-slate-300">
                    {severity}
                  </span>
                  <span className="text-slate-400">{value}</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${severityColors[severity]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1424] p-6">
          <h2 className="mb-5 text-sm font-bold text-white">
            SYSTEM OVERVIEW
          </h2>

          <div className="space-y-4">
            {[
              ["Database Connection", error ? "ERROR" : loading ? "CONNECTING" : "CONNECTED"],
              ["Detection Engine", "ACTIVE"],
              ["Event Monitoring", "RUNNING"],
              ["Data Refresh", "10 SECONDS"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between border-b border-slate-800 pb-3"
              >
                <span className="text-xs text-slate-400">{label}</span>
                <span className={`text-[10px] font-bold ${
                  value === "ERROR" ? "text-red-400" : "text-emerald-400"
                }`}>
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg border border-cyan-400/10 bg-cyan-400/5 p-4">
            <p className="text-xs font-semibold text-cyan-300">
              CLOUDSENTRY MONITORING
            </p>
            <p className="mt-2 text-[11px] leading-5 text-slate-400">
              Security events are collected and analyzed using
              rule-based detection mechanisms.
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b1424]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">
          <div>
            <h2 className="text-sm font-bold text-white">
              RECENT SECURITY EVENTS
            </h2>
            <p className="mt-1 text-[10px] text-slate-500">
              Latest recorded threat detections
            </p>
          </div>

          <Link
            href="/threat-monitor"
            className="text-[10px] font-bold tracking-wider text-cyan-400 hover:text-cyan-300"
          >
            VIEW ALL →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-162.5 text-left text-xs">
            <thead className="bg-[#101d30] text-slate-400">
              <tr>
                <th className="px-5 py-4">THREAT TYPE</th>
                <th className="px-5 py-4">SOURCE IP</th>
                <th className="px-5 py-4">SEVERITY</th>
                <th className="px-5 py-4">DETECTED AT</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {events.slice(0, 7).map((event) => (
                <tr key={event.id} className="hover:bg-white/2">
                  <td className="px-5 py-4 font-medium text-slate-200">
                    {event.threat_type}
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {event.source_ip || "Unknown"}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-[9px] font-bold uppercase ${
                      event.severity === "critical"
                        ? "bg-red-500/10 text-red-400"
                        : event.severity === "high"
                          ? "bg-orange-500/10 text-orange-400"
                          : event.severity === "medium"
                            ? "bg-yellow-500/10 text-yellow-400"
                            : "bg-emerald-500/10 text-emerald-400"
                    }`}>
                      {event.severity}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {event.detected_at
                      ? new Date(event.detected_at).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}

              {!loading && events.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-slate-500">
                    No security events recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 text-[9px] tracking-wider text-slate-600">
        <span>CLOUDSENTRY SECURITY COMMAND CENTER</span>
        <button
          onClick={loadEvents}
          className="text-cyan-400 hover:text-cyan-300"
        >
          ↻ REFRESH DATA
        </button>
      </div>
    </div>
  );
}
