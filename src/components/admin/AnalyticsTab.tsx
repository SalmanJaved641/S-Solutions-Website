"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Clock,
  Download,
  Eye,
  Globe,
  Laptop,
  MapPin,
  MousePointerClick,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  Trash2,
  TrendingUp,
  Users,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { TrafficChart } from "./TrafficChart";
import type { AnalyticsRange, AnalyticsSummary } from "@/lib/analytics-types";

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return "0s";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function relativeTime(ts: number): string {
  const diff = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (diff < 60) return `${diff}s ago`;
  const m = Math.floor(diff / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function DeviceIcon({ label }: { label: string }) {
  const lower = label.toLowerCase();
  if (lower.includes("mobile")) return <Smartphone size={14} className="text-primary-400" />;
  if (lower.includes("tablet")) return <Tablet size={14} className="text-secondary-400" />;
  return <Laptop size={14} className="text-primary-400" />;
}

export function AnalyticsTab() {
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState("");

  const fetchSummary = useCallback(async (selectedRange: AnalyticsRange, silent = false) => {
    if (!silent) setRefreshing(true);
    setError("");
    try {
      const res = await fetch(`/api/analytics/summary?range=${selectedRange}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load analytics");
      const json = (await res.json()) as AnalyticsSummary;
      setData(json);
    } catch {
      setError("Could not load analytics data. Please try refreshing.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/analytics/summary?range=${range}`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load analytics");
        return res.json() as Promise<AnalyticsSummary>;
      })
      .then((json) => {
        if (cancelled) return;
        setData(json);
        setError("");
      })
      .catch(() => {
        if (!cancelled) setError("Could not load analytics data. Please try refreshing.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [range]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      void fetchSummary(range, true);
    }, 10_000);
    return () => window.clearInterval(id);
  }, [autoRefresh, range, fetchSummary]);

  const handleExport = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `me4tech-analytics-${range}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = async () => {
    setRefreshing(true);
    try {
      await fetch("/api/analytics/summary", { method: "DELETE" });
      setConfirmClear(false);
      await fetchSummary(range);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-secondary-400">
            Real-Time Insights
          </p>
          <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-muted">
            Live visitor tracking, traffic graphs, locations, devices, SEO &amp; navigation flow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              autoRefresh
                ? "border-green-500/30 bg-green-500/10 text-green-300"
                : "border-white/10 bg-white/[0.03] text-white/55 hover:text-white"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                autoRefresh ? "bg-green-400 shadow-[0_0_8px_#22c55e]" : "bg-white/30"
              }`}
            />
            {autoRefresh ? "Live 10s" : "Paused"}
          </button>

          <button
            type="button"
            onClick={() => void fetchSummary(range)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-white/75 transition hover:border-white/25 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExport}
            disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-white/75 transition hover:border-white/25 hover:text-white disabled:opacity-50"
          >
            <Download size={13} />
            Export
          </button>

          {confirmClear ? (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleClear()}
                className="rounded-xl bg-red-500/20 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/30"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-xl border border-white/10 px-3 py-2 text-xs text-white/60 hover:text-white"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-white/60 transition hover:border-red-500/30 hover:text-red-300"
            >
              <Trash2 size={13} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Persistence status notice */}
      {data && (
        <div
          className={`flex flex-col gap-1 rounded-2xl border px-4 py-3 text-xs leading-5 sm:flex-row sm:items-center sm:gap-3 ${
            data.persistence === "redis"
              ? "border-green-500/25 bg-green-500/[0.06] text-green-200/90"
              : data.persistence === "file"
              ? "border-primary-400/25 bg-primary-500/[0.06] text-primary-200/90"
              : "border-secondary-500/30 bg-secondary-500/[0.08] text-secondary-200/95"
          }`}
        >
          {data.persistence === "memory" ? (
            <AlertTriangle size={15} className="shrink-0 text-secondary-400" />
          ) : (
            <CheckCircle2
              size={15}
              className={`shrink-0 ${data.persistence === "redis" ? "text-green-400" : "text-primary-400"}`}
            />
          )}
          <p>
            {data.persistence === "redis" && (
              <>
                <strong>Persistent storage active:</strong> Real analytics &amp; settings are saved to Upstash Redis / Vercel KV across all regions.
              </>
            )}
            {data.persistence === "file" && (
              <>
                <strong>Local file storage active:</strong> Real analytics &amp; settings are saved locally in <code className="rounded bg-white/10 px-1">.data/</code>. City names appear automatically once deployed on Vercel.
              </>
            )}
            {data.persistence === "memory" && (
              <>
                <strong>Temporary serverless memory:</strong> Connect <strong>Upstash Redis / Vercel KV</strong> in Vercel and add{" "}
                <code className="rounded bg-white/10 px-1">UPSTASH_REDIS_REST_URL</code> &amp;{" "}
                <code className="rounded bg-white/10 px-1">UPSTASH_REDIS_REST_TOKEN</code> so real visitor data persists permanently across deployments.
              </>
            )}
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
          ))}
        </div>
      ) : data ? (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {[
              {
                label: "Live Visitors",
                value: data.liveVisitors,
                sub: "Active in last 3 min",
                icon: Activity,
                color: "text-green-400",
                glow: true,
              },
              {
                label: "Today's Views",
                value: data.todayViews,
                sub: `${data.todayVisitors} unique today`,
                icon: Eye,
                color: "text-primary-400",
              },
              {
                label: range === "24h" ? "24h Visitors" : range === "7d" ? "7-Day Visitors" : "12-Month Visitors",
                value: data.rangeVisitors,
                sub: `${data.rangeViews} total views`,
                icon: Users,
                color: "text-secondary-400",
              },
              {
                label: "Avg. Session Time",
                value: formatDuration(data.avgDurationSec),
                sub: "Real dwell time",
                icon: Clock,
                color: "text-purple-400",
              },
              {
                label: "Bounce Rate",
                value: `${data.bounceRate}%`,
                sub: `${data.totalSessions} sessions`,
                icon: MousePointerClick,
                color: "text-amber-400",
              },
              {
                label: "Pages / Session",
                value: data.pagesPerSession,
                sub: `${data.totalViewsAllTime} all-time views`,
                icon: TrendingUp,
                color: "text-cyan-400",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 sm:p-5"
                >
                  <div className="flex items-center gap-2 text-[11px] text-white/50 sm:text-xs">
                    <Icon size={14} className={card.color} />
                    <span className="truncate">{card.label}</span>
                    {card.glow && (
                      <span className="ml-auto inline-block size-2 shrink-0 rounded-full bg-green-400 shadow-[0_0_8px_#22c55e]" />
                    )}
                  </div>
                  <p className="mt-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                    {card.value}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-white/35">{card.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Active Live Pages */}
          {data.livePages.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-green-500/20 bg-green-500/[0.05] px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-green-300">
                <span className="size-2 rounded-full bg-green-400 shadow-[0_0_8px_#22c55e]" />
                Active pages right now:
              </span>
              {data.livePages.map((lp) => (
                <span
                  key={lp.path}
                  className="rounded-full border border-green-500/25 bg-black/30 px-2.5 py-1 font-mono text-[11px] text-white/85"
                >
                  {lp.path} · {lp.count}
                </span>
              ))}
            </div>
          )}

          {/* Traffic Line/Area Graph */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-base font-semibold">Traffic Trend</h2>
                <p className="text-xs text-white/45">
                  Real page views and unique visitors over time
                </p>
              </div>
              <div className="flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                {([
                  ["24h", "24H"],
                  ["7d", "7 Days"],
                  ["12m", "12 Months"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRange(value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      range === value
                        ? "bg-primary-500/25 text-primary-300"
                        : "text-white/45 hover:text-white/80"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <TrafficChart data={data.series} />
          </div>

          {/* Locations (Cities) & Devices */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* By City */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
                  <MapPin size={16} className="text-secondary-400" />
                  By City &amp; Location
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/35">
                  Live Geo
                </span>
              </div>
              <p className="mt-1 text-xs text-white/40">
                Only cities with real incoming visitors are listed.
              </p>

              <div className="mt-5 space-y-3">
                {data.cities.length === 0 ? (
                  <p className="rounded-xl bg-white/[0.02] px-4 py-6 text-center text-xs text-white/40">
                    No city visits recorded yet in this period.
                  </p>
                ) : (
                  data.cities.map((c) => (
                    <div key={`${c.city}-${c.country}`} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex min-w-0 items-center gap-2 font-medium text-white/85">
                          <span className="truncate">{c.city}</span>
                          {c.country && (
                            <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-white/55">
                              {c.country}
                            </span>
                          )}
                        </span>
                        <span className="shrink-0 text-white/50">
                          {c.count} · {c.pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-500"
                          style={{ width: `${Math.max(4, c.pct)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* By Device + Browsers & OS */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
                <Smartphone size={16} className="text-primary-400" />
                By Device, Browser &amp; OS
              </h2>

              <div className="mt-5 space-y-3">
                {data.devices.length === 0 ? (
                  <p className="rounded-xl bg-white/[0.02] px-4 py-6 text-center text-xs text-white/40">
                    No device traffic recorded yet in this period.
                  </p>
                ) : (
                  data.devices.map((d) => (
                    <div key={d.label} className="flex items-center gap-3 text-xs">
                      <DeviceIcon label={d.label} />
                      <span className="w-16 shrink-0 text-white/75">{d.label}</span>
                      <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-primary-400 transition-all duration-500"
                          style={{ width: `${Math.max(4, d.pct)}%` }}
                        />
                      </div>
                      <span className="w-20 shrink-0 text-right text-white/50">
                        {d.count} ({d.pct}%)
                      </span>
                    </div>
                  ))
                )}
              </div>

              {(data.browsers.length > 0 || data.operatingSystems.length > 0) && (
                <div className="mt-6 grid gap-4 border-t border-white/8 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-white/40">
                      Browsers
                    </p>
                    <div className="space-y-1.5 text-xs">
                      {data.browsers.slice(0, 4).map((b) => (
                        <div key={b.label} className="flex justify-between text-white/70">
                          <span>{b.label}</span>
                          <span className="text-white/40">{b.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-white/40">
                      Operating Systems
                    </p>
                    <div className="space-y-1.5 text-xs">
                      {data.operatingSystems.slice(0, 4).map((o) => (
                        <div key={o.label} className="flex justify-between text-white/70">
                          <span>{o.label}</span>
                          <span className="text-white/40">{o.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Page Performance Table */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
              <Globe size={16} className="text-primary-400" />
              Page Performance
            </h2>
            <div className="mt-4 overflow-x-auto">
              {data.pages.length === 0 ? (
                <p className="rounded-xl bg-white/[0.02] px-4 py-6 text-center text-xs text-white/40">
                  No page views yet in this period.
                </p>
              ) : (
                <table className="w-full min-w-[460px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-white/40">
                      <th className="pb-2.5 pr-4 font-normal">Page</th>
                      <th className="pb-2.5 px-3 text-right font-normal">Views</th>
                      <th className="pb-2.5 px-3 text-right font-normal">Visitors</th>
                      <th className="pb-2.5 px-3 text-right font-normal">Avg. Time</th>
                      <th className="pb-2.5 pl-3 text-right font-normal">Exit Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {data.pages.map((p) => (
                      <tr key={p.path} className="text-white/80 hover:bg-white/[0.02]">
                        <td className="py-3 pr-4 font-mono text-primary-300">{p.path}</td>
                        <td className="py-3 px-3 text-right">{p.views}</td>
                        <td className="py-3 px-3 text-right text-white/60">{p.visitors}</td>
                        <td className="py-3 px-3 text-right text-white/60">
                          {formatDuration(p.avgDurationSec)}
                        </td>
                        <td className="py-3 pl-3 text-right text-white/50">{p.exitRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Navigation Flow & SEO Insights */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* User Navigation Flow */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <h2 className="font-heading text-base font-semibold">User Navigation Flow</h2>
              <p className="mt-1 text-xs text-white/40">
                Which page visitors switch from and navigate to
              </p>
              <div className="mt-4 space-y-2.5">
                {data.transitions.length === 0 ? (
                  <p className="rounded-xl bg-white/[0.02] px-4 py-6 text-center text-xs text-white/40">
                    No multi-page transitions recorded yet.
                  </p>
                ) : (
                  data.transitions.map((t) => (
                    <div
                      key={`${t.from}-${t.to}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.025] px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2 font-mono">
                        <span className="truncate text-white/75">{t.from}</span>
                        <ArrowRight size={12} className="shrink-0 text-secondary-400" />
                        <span className="truncate text-primary-300">{t.to}</span>
                      </div>
                      <span className="shrink-0 rounded-full bg-primary-500/15 px-2.5 py-0.5 text-[11px] font-medium text-primary-300">
                        {t.count}×
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* SEO & Traffic Sources */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
                <Search size={16} className="text-secondary-400" />
                SEO &amp; Traffic Sources
              </h2>
              <p className="mt-1 text-xs text-white/40">
                Organic search, social referrals, direct visits &amp; campaigns
              </p>

              {data.sourceCategories.length === 0 && data.referrers.length === 0 ? (
                <p className="mt-4 rounded-xl bg-white/[0.02] px-4 py-6 text-center text-xs text-white/40">
                  No traffic sources recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {data.sourceCategories.map((c) => (
                      <div
                        key={c.category}
                        className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                      >
                        <p className="text-white/45">{c.category}</p>
                        <p className="mt-0.5 font-heading text-base font-semibold text-white">
                          {c.pct}%{" "}
                          <span className="text-[11px] font-normal text-white/40">({c.count})</span>
                        </p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-white/40">
                      Top Referrers
                    </p>
                    <div className="space-y-2 text-xs">
                      {data.referrers.slice(0, 6).map((r) => (
                        <div key={`${r.source}-${r.category}`} className="flex items-center justify-between gap-2">
                          <span className="truncate text-white/80">{r.source}</span>
                          <span className="shrink-0 text-white/45">
                            {r.category} · {r.count} ({r.pct}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {data.landingPages.length > 0 && (
                    <div className="border-t border-white/8 pt-4">
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-white/40">
                        Top Entry / Landing Pages (SEO)
                      </p>
                      <div className="space-y-1.5 text-xs">
                        {data.landingPages.slice(0, 5).map((lp) => (
                          <div key={lp.path} className="flex items-center justify-between">
                            <span className="font-mono text-primary-300">{lp.path}</span>
                            <span className="text-white/45">
                              {lp.sessions} sessions ({lp.pct}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.campaigns.length > 0 && (
                    <div className="border-t border-white/8 pt-4">
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-white/40">
                        UTM Campaigns
                      </p>
                      <div className="space-y-1.5 text-xs">
                        {data.campaigns.map((cm) => (
                          <div key={`${cm.name}-${cm.source}-${cm.medium}`} className="flex items-center justify-between gap-2">
                            <span className="truncate text-white/80">
                              {cm.name} <span className="text-white/35">({cm.source}/{cm.medium})</span>
                            </span>
                            <span className="shrink-0 text-secondary-400">{cm.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Recent Live Activity Feed */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold">Recent Visitor Activity</h2>
            <div className="mt-4 space-y-2">
              {data.recent.length === 0 ? (
                <p className="rounded-xl bg-white/[0.02] px-4 py-6 text-center text-xs text-white/40">
                  Real page views will appear here automatically as visitors browse the site.
                </p>
              ) : (
                data.recent.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.02] px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="font-mono text-primary-300">{item.path}</span>
                      <span className="text-white/25">•</span>
                      <span className="text-white/65">
                        {item.city || "Unknown"}
                        {item.country ? `, ${item.country}` : ""}
                      </span>
                      <span className="text-white/25">•</span>
                      <span className="capitalize text-white/50">
                        {item.device} / {item.browser}
                      </span>
                      <span className="text-white/25">•</span>
                      <span className="text-white/45">{item.source}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-white/35">
                      {relativeTime(item.timestamp)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
