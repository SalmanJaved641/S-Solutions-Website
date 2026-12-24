"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BarChart3,
  FileEdit,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { AnalyticsTab } from "@/components/admin/AnalyticsTab";
import { ContentTab } from "@/components/admin/ContentTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import type { PersistenceMode, SiteSettings, SiteSettingsPatch } from "@/lib/analytics-types";

type Section = "analytics" | "edit" | "settings";
const navItems: { id: Section; label: string; icon: typeof BarChart3 }[] = [
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "edit", label: "Edit Content", icon: FileEdit },
  { id: "settings", label: "Settings", icon: Settings },
];

const emptySubscribe = () => () => {};
function useIsAuthed() {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.sessionStorage.getItem("admin_auth") === "true",
    () => null
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const authed = useIsAuthed();
  const [section, setSection] = useState<Section>("analytics");
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [persistence, setPersistence] = useState<PersistenceMode | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (authed === false) {
      router.replace("/admin");
    }
  }, [authed, router]);

  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          json: { settings: SiteSettings; persistence: PersistenceMode } | null
        ) => {
          if (cancelled || !json) return;
          setSettings(json.settings);
          setPersistence(json.persistence);
        }
      )
      .catch(() => {
        /* ignore */
      });
    return () => {
      cancelled = true;
    };
  }, [authed]);

  const handleUpdateSettings = async (patch: SiteSettingsPatch) => {
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        setSavedMsg("Failed to save changes. Please try again.");
        window.setTimeout(() => setSavedMsg(""), 3500);
        return;
      }
      const json = (await res.json()) as {
        settings: SiteSettings;
        persistence: PersistenceMode;
      };
      setSettings(json.settings);
      setPersistence(json.persistence);
      setSavedMsg("Changes saved and applied live.");
      window.setTimeout(() => setSavedMsg(""), 3500);
    } catch {
      setSavedMsg("Network error while saving. Please try again.");
      window.setTimeout(() => setSavedMsg(""), 3500);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem("admin_auth");
    router.replace("/admin");
  };

  if (authed !== true) return null;

  return (
    <main id="main-content" className="min-h-screen bg-bg pb-16 pt-28 sm:pt-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Mobile navigation strip — sits cleanly below fixed site Header */}
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                  active
                    ? "border-primary-400/35 bg-primary-500/15 text-primary-300"
                    : "border-white/10 bg-white/[0.03] text-white/60 hover:text-white"
                }`}
              >
                <Icon size={15} />
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs text-white/50 transition hover:border-red-500/30 hover:text-red-300"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>

        {/* Desktop layout: sticky sidebar stays cleanly inside main above Footer */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          <aside className="hidden w-60 shrink-0 flex-col rounded-2xl border border-white/10 bg-white/[0.025] p-4 lg:sticky lg:top-28 lg:flex lg:max-h-[calc(100vh-8.5rem)]">
            <div className="mb-5 border-b border-white/8 px-2 pb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-secondary-400">
                Admin Panel
              </p>
              <p className="mt-1 font-heading text-lg font-semibold text-white">
                {siteConfig.name}
              </p>
            </div>

            <nav aria-label="Admin navigation" className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-primary-500/15 text-primary-300"
                        : "text-white/55 hover:bg-white/[0.04] hover:text-white/90"
                    }`}
                  >
                    <Icon size={17} />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 space-y-1 border-t border-white/8 pt-4">
              <Link
                href="/"
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-white/55 transition hover:bg-white/[0.04] hover:text-white"
              >
                <ExternalLink size={16} />
                View Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-white/50 transition hover:bg-red-500/10 hover:text-red-300"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </aside>

          {/* Main tab content */}
          <div className="min-w-0 flex-1">
            {section === "analytics" && <AnalyticsTab />}
            {section === "edit" && (
              <ContentTab
                settings={settings}
                saving={saving}
                savedMsg={savedMsg}
                onUpdate={handleUpdateSettings}
              />
            )}
            {section === "settings" && (
              <SettingsTab
                settings={settings}
                persistence={persistence}
                saving={saving}
                savedMsg={savedMsg}
                onUpdate={handleUpdateSettings}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
