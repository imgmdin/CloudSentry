
"use client";

import { useCallback, useEffect, useState } from "react";

export default function ThreatMonitor() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("all");

  const loadEvents = useCallback(async () => {
    try {
      const response = await fetch("/api/events");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load threats");
      }

      setEvents(Array.isArray(result.events) ? result.events : []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to connect to database");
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

  const filteredEvents = events.filter((event) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (event.threat_type || "").toLowerCase().includes(searchText) ||
      (event.source_ip || "").toLowerCase().includes(searchText) ||
      (event.description || "").toLowerCase().includes(searchText);

    const matchesSeverity =
      severity === "all" || event.severity === severity;

    return matchesSearch && matchesSeverity;
  });

  function severityColor(value) {
    const colors = {
      critical: "border-red-500/20 bg-red-500/10 text-red-400",
      high: "border-orange-500/20 bg-orange-500/10 text-orange-400",
      medium: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
      low: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    };

    return colors[value] || "border-slate-500/20 bg-slate-500/10 text-slate-400";
  }

  const stats = [
    {
      label: "TOTAL EVENTS",
      value: events.length,
      color: "text-cyan-300",
      icon: "◈",
    },
    {
      label: "CRITICAL THREATS",
      value: events.filter((e) => e.severity === "critical").length,
      color: "text-red-400",
      icon: "⚠",
    },
    {
      label: "HIGH SEVERITY",
      value: events.filter((e) => e.severity === "high").length,
      color: "text-orange-400",
      icon: "◉",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-cyan-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
            SECURITY OPERATIONS / LIVE MONITORING
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">
            Threat <span className="text-cyan-400">Monitoring</span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Investigate, filter and monitor detected security events.
          </p>
        </div>

        <button
          onClick={loadEvents}
          disabled={loading}
          className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-5 py-3 text-xs font-bold tracking-wider text-cyan-300 transition hover:bg-cyan-400/20 disabled:opacity-50"
        >
          {loading ? "LOADING..." : "↻  REFRESH DATA"}
        </button>
      </section>

      {/* Error Message */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          ⚠ {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((item) => (
          <div
            key={item.label}
            className="group relative overflow-hidden rounded-2xl border border-cyan-500/10 bg-[#0b1424] p-5 transition hover:border-cyan-400/30"
          >
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-cyan-400/4 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.16em] text-slate-500">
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
              DATABASE SECURITY RECORDS
            </p>
          </div>
        ))}
      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-cyan-500/10 bg-[#0b1424] p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="text-cyan-400">⌕</span>
          <h2 className="text-sm font-bold text-white">
            Event Investigation
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_220px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search threat type, IP address or description..."
            className="rounded-xl border border-slate-700/70 bg-[#070e1b] px-4 py-3 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50"
          />

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="rounded-xl border border-slate-700/70 bg-[#070e1b] px-4 py-3 text-xs text-slate-300 outline-none focus:border-cyan-400/50"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </section>

      {/* Security Events Table */}
      <section className="overflow-hidden rounded-2xl border border-cyan-500/10 bg-[#0b1424]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/10 p-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <h2 className="text-sm font-bold text-white">
                Security Event Records
              </h2>
            </div>

            <p className="mt-2 text-[10px] text-slate-500">
              LIVE DATABASE FEED / SUPABASE POSTGRESQL
            </p>
          </div>

          <span className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 text-[10px] font-bold text-cyan-300">
            {filteredEvents.length} RESULTS
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-237.5 text-left text-xs">
            <thead className="bg-white/2.5 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="p-4">Threat Type</th>
                <th className="p-4">Source IP</th>
                <th className="p-4">Severity</th>
                <th className="p-4">Status</th>
                <th className="p-4">Description</th>
                <th className="p-4">Detected At</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-slate-500">
                    Loading security records...
                  </td>
                </tr>
              ) : filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-slate-500">
                    No matching security events found.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((event) => (
                  <tr
                    key={event.id}
                    className="border-t border-white/4 transition hover:bg-cyan-400/2.5"
                  >
                    <td className="whitespace-nowrap p-4 font-semibold text-slate-200">
                      {event.threat_type}
                    </td>

                    <td className="whitespace-nowrap p-4 font-mono text-cyan-300/80">
                      {event.source_ip}
                    </td>

                    <td className="p-4">
                      <span className={`inline-block rounded-md border px-2.5 py-1 text-[9px] font-bold tracking-wider ${severityColor(event.severity)}`}>
                        {(event.severity || "unknown").toUpperCase()}
                      </span>
                    </td>

                    <td className="p-4 text-slate-400">
                      {event.status || "Unknown"}
                    </td>

                    <td className="max-w-sm p-4 text-slate-500">
                      {event.description || "No description available"}
                    </td>

                    <td className="whitespace-nowrap p-4 text-slate-500">
                      {event.detected_at
                        ? new Date(event.detected_at).toLocaleString()
                        : "N/A"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-cyan-500/10 px-5 py-3 text-[9px] tracking-wider text-slate-600">
          AUTO REFRESH: 10 SECONDS
          <span className="float-right">CLOUDSENTRY SECURITY ENGINE</span>
        </div>
      </section>
    </div>
  );
}
