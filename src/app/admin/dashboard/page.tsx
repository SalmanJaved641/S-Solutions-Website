"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BarChart3,
  Users,
  Eye,
  Clock,
  TrendingUp,
  FileEdit,
  Settings,
  LogOut,
  Home,
  Globe,
  Smartphone,
  Activity,
} from "lucide-react";

/* ---------- mock data helpers ---------- */
function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateWeekly() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map((d) => ({ day: d, visitors: rand(40, 320) }));
}

function generateMonthly() {
  return Array.from({ length: 12 }, (_, i) => ({
    month: [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ][i],
    visitors: rand(800, 5500),
  }));
}

const pageStats = [
  { page: "/", name: "Home", views: rand(1200, 4200), avgTime: `${rand(1, 4)}m ${rand(10, 55)}s` },
  { page: "/about", name: "About", views: rand(300, 1500), avgTime: `${rand(1, 3)}m ${rand(10, 50)}s` },
  { page: "/projects", name: "Projects", views: rand(600, 2800), avgTime: `${rand(2, 5)}m ${rand(10, 55)}s` },
  { page: "/services", name: "Services", views: rand(400, 2000), avgTime: `${rand(1, 4)}m ${rand(10, 50)}s` },
  { page: "/contact", name: "Contact", views: rand(200, 900), avgTime: `${rand(0, 2)}m ${rand(10, 55)}s` },
];

/* ---------- simple bar component ---------- */
function SimpleBar({ data, xKey, yKey, maxH = 120 }: { data: Record<string, unknown>[]; xKey: string; yKey: string; maxH?: number }) {
  const max = Math.max(...data.map((d) => d[yKey] as number));
  return (
    <div className="flex items-end gap-1.5 sm:gap-2" style={{ height: maxH }}>
      {data.map((d, i) => {
        const val = d[yKey] as number;
        const h = max > 0 ? (val / max) * maxH : 0;
        return (
          <div key={i} className="group flex flex-1 flex-col items-center gap-1">
            <span className="hidden text-[10px] text-white/40 group-hover:block">
              {val}
            </span>
            <div
              className="w-full min-w-[6px] rounded-t bg-gradient-to-t from-primary-500 to-primary-400 transition-all duration-300 group-hover:from-secondary-500 group-hover:to-secondary-400"
              style={{ height: h }}
            />
            <span className="text-[9px] text-white/40 sm:text-[10px]">
              {d[xKey] as string}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- sidebar nav items ---------- */
type Section = "analytics" | "edit" | "settings";
const navItems: { id: Section; label: string; icon: typeof BarChart3 }[] = [
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "edit", label: "Edit Content", icon: FileEdit },
  { id: "settings", label: "Settings", icon: Settings },
];

/* ---------- main ---------- */
export default function AdminDashboard() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [section, setSection] = useState<Section>("analytics");
  const [liveVisitors, setLiveVisitors] = useState(rand(1, 18));
  const [dateRange, setDateRange] = useState<"weekly" | "monthly">("weekly");

  const weekly = useMemo(generateWeekly, []);
  const monthly = useMemo(generateMonthly, []);

  useEffect(() => {
    if (sessionStorage.getItem("admin_auth") !== "true") {
      router.replace("/admin");
    } else {
      setAuthed(true);
    }
  }, [router]);

  // simulate live visitor count
  useEffect(() => {
    const id = setInterval(() => setLiveVisitors(rand(1, 25)), 5000);
    return () => clearInterval(id);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth");
    router.replace("/admin");
  };

  if (!authed) return null;

  const totalVisitors = weekly.reduce((s, d) => s + d.visitors, 0);
  const todayVisitors = weekly[weekly.length - 1]?.visitors ?? 0;

  return (
    <div className="flex min-h-screen bg-bg">
      {/* sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 flex w-16 flex-col items-center border-r border-white/10 bg-white/[.02] py-6 sm:w-56 sm:items-stretch sm:px-4">
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2 sm:justify-start"
        >
          <Home size={20} className="text-primary-400" />
          <span className="hidden text-sm font-semibold sm:inline">
            S Solutions
          </span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "bg-primary-500/15 text-primary-400" : "text-white/50 hover:bg-white/[.04] hover:text-white/80"}`}
              >
                <Icon size={18} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/40 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </aside>

      {/* main content */}
      <div className="ml-16 flex-1 p-4 sm:ml-56 sm:p-8">
        {/* ---- ANALYTICS ---- */}
        {section === "analytics" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
                Analytics
              </h1>
              <p className="mt-1 text-sm text-muted">
                Website traffic overview and visitor insights
              </p>
            </div>

            {/* stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Live Visitors",
                  value: liveVisitors,
                  icon: Activity,
                  color: "text-green-400",
                  glow: true,
                },
                {
                  label: "Today",
                  value: todayVisitors,
                  icon: Eye,
                  color: "text-primary-400",
                },
                {
                  label: "This Week",
                  value: totalVisitors,
                  icon: TrendingUp,
                  color: "text-secondary-400",
                },
                {
                  label: "Avg. Time",
                  value: "2m 34s",
                  icon: Clock,
                  color: "text-purple-400",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-white/10 bg-white/[.03] p-5"
                  >
                    <div className="flex items-center gap-2 text-xs text-white/40">
                      <Icon size={14} className={card.color} />
                      {card.label}
                      {card.glow && (
                        <span className="ml-auto inline-block size-2 rounded-full bg-green-400 shadow-[0_0_8px_#22c55e]" />
                      )}
                    </div>
                    <p className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
                      {card.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* chart toggle + chart */}
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Visitors</h2>
                <div className="flex gap-1 rounded-lg bg-white/[.04] p-0.5">
                  {(["weekly", "monthly"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setDateRange(r)}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition ${dateRange === r ? "bg-primary-500/20 text-primary-400" : "text-white/40 hover:text-white/70"}`}
                    >
                      {r === "weekly" ? "Weekly" : "Monthly"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                {dateRange === "weekly" ? (
                  <SimpleBar data={weekly as unknown as Record<string, unknown>[]} xKey="day" yKey="visitors" />
                ) : (
                  <SimpleBar data={monthly as unknown as Record<string, unknown>[]} xKey="month" yKey="visitors" />
                )}
              </div>
            </div>

            {/* page stats */}
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-7">
              <h2 className="text-sm font-semibold">Page Performance</h2>
              <div className="mt-4 space-y-3">
                {pageStats.map((p) => (
                  <div
                    key={p.page}
                    className="flex items-center justify-between rounded-xl bg-white/[.02] px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <Globe size={14} className="text-primary-400" />
                      <span className="text-white/80">{p.name}</span>
                      <span className="text-xs text-white/30">{p.page}</span>
                    </div>
                    <div className="flex gap-6 text-xs text-white/50">
                      <span>{p.views.toLocaleString()} views</span>
                      <span className="hidden sm:inline">
                        avg {p.avgTime}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* device breakdown */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[.03] p-5">
                <h3 className="mb-3 text-sm font-semibold">By Device</h3>
                {[
                  { label: "Desktop", pct: 58, icon: Globe },
                  { label: "Mobile", pct: 36, icon: Smartphone },
                  { label: "Tablet", pct: 6, icon: Users },
                ].map((d) => {
                  const Icon = d.icon;
                  return (
                    <div
                      key={d.label}
                      className="mb-2 flex items-center gap-3 text-sm"
                    >
                      <Icon size={14} className="text-white/30" />
                      <span className="w-16 text-white/60">{d.label}</span>
                      <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[.06]">
                        <div
                          className="h-full rounded-full bg-primary-400"
                          style={{ width: `${d.pct}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs text-white/40">
                        {d.pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[.03] p-5">
                <h3 className="mb-3 text-sm font-semibold">Top Referrers</h3>
                {[
                  { src: "google.com", visits: rand(300, 1200) },
                  { src: "instagram.com", visits: rand(100, 600) },
                  { src: "facebook.com", visits: rand(80, 500) },
                  { src: "direct", visits: rand(200, 900) },
                ].map((r) => (
                  <div
                    key={r.src}
                    className="mb-2 flex items-center justify-between text-sm text-white/60"
                  >
                    <span>{r.src}</span>
                    <span className="text-xs text-white/40">
                      {r.visits} visits
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ---- EDIT CONTENT ---- */}
        {section === "edit" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
                Edit Content
              </h1>
              <p className="mt-1 text-sm text-muted">
                Manage projects, services and site content
              </p>
            </div>

            {/* projects list */}
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Projects</h2>
                <button className="rounded-lg border border-primary-400/30 bg-primary-500/10 px-3 py-1.5 text-xs font-medium text-primary-400 transition hover:bg-primary-500/20">
                  + Add Project
                </button>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  "Novarox",
                  "Santé et Beaute",
                  "Red Comb Alarm",
                  "Drop Shelf",
                  "Performance Dashboard",
                  "Ghar Per",
                  "YETP",
                  "Lazy Mall",
                  "NIMBUS",
                ].map((name) => (
                  <div
                    key={name}
                    className="flex items-center justify-between rounded-xl bg-white/[.02] px-4 py-3"
                  >
                    <span className="text-sm text-white/80">{name}</span>
                    <button className="text-xs text-primary-400 transition hover:text-primary-300">
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* services list */}
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Services</h2>
                <button className="rounded-lg border border-primary-400/30 bg-primary-500/10 px-3 py-1.5 text-xs font-medium text-primary-400 transition hover:bg-primary-500/20">
                  + Add Service
                </button>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  "Web Development",
                  "Shopify E-Commerce",
                  "Performance Marketing",
                  "App Development",
                ].map((name) => (
                  <div
                    key={name}
                    className="flex items-center justify-between rounded-xl bg-white/[.02] px-4 py-3"
                  >
                    <span className="text-sm text-white/80">{name}</span>
                    <button className="text-xs text-primary-400 transition hover:text-primary-300">
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ---- SETTINGS ---- */}
        {section === "settings" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
                Settings
              </h1>
              <p className="mt-1 text-sm text-muted">
                Site configuration and preferences
              </p>
            </div>

            <div className="max-w-lg rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-7">
              <h2 className="text-sm font-semibold">Site Tagline</h2>
              <input
                type="text"
                defaultValue="A studio that ships like it owns the outcome."
                className="mt-3 w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm text-white outline-none transition focus:border-primary-400/50"
              />
              <button className="mt-4 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600">
                Save
              </button>
            </div>

            <div className="max-w-lg rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-7">
              <h2 className="text-sm font-semibold">Change Password</h2>
              <div className="mt-3 space-y-3">
                <input
                  type="password"
                  placeholder="Current password"
                  className="w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm text-white outline-none transition focus:border-primary-400/50"
                />
                <input
                  type="password"
                  placeholder="New password"
                  className="w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm text-white outline-none transition focus:border-primary-400/50"
                />
              </div>
              <button className="mt-4 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600">
                Update Password
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
