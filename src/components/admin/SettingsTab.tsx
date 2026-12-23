"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  ShieldAlert,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { PersistenceMode, SiteSettings } from "@/lib/analytics-types";

export function SettingsTab({
  settings,
  persistence,
  saving,
  savedMsg,
  onUpdate,
}: {
  settings: SiteSettings | null;
  persistence: PersistenceMode | null;
  saving: boolean;
  savedMsg: string;
  onUpdate: (patch: Partial<Pick<SiteSettings, "showPricing" | "availableForWork" | "siteTagline">>) => Promise<void>;
}) {
  const [taglineDraft, setTaglineDraft] = useState<string | null>(null);
  const taglineValue = taglineDraft ?? settings?.siteTagline ?? "";
  const showPricing = settings?.showPricing ?? false;
  const availableForWork = settings?.availableForWork ?? true;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-secondary-400">
          Configuration
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Website visibility, brand configuration, SEO status, and storage details.
        </p>
      </div>

      {savedMsg && (
        <div className="inline-flex items-center gap-2 rounded-xl border border-green-500/25 bg-green-500/10 px-4 py-2.5 text-xs text-green-300">
          <CheckCircle2 size={14} />
          {savedMsg}
        </div>
      )}

      {/* Visibility Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <h2 className="font-heading text-base font-semibold">Visibility &amp; Sections</h2>
        <div className="mt-4 divide-y divide-white/[0.07]">
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-white">Show Pricing Section on Home Page</p>
              <p className="mt-0.5 text-xs text-white/45">
                Currently {showPricing ? "visible" : "hidden"} on the live homepage.
              </p>
            </div>
            <button
              type="button"
              disabled={saving || !settings}
              onClick={() => void onUpdate({ showPricing: !showPricing })}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                showPricing
                  ? "bg-green-500/20 text-green-300 hover:bg-green-500/30"
                  : "border border-white/15 bg-white/[0.05] text-white/75 hover:bg-white/[0.1]"
              }`}
            >
              {showPricing ? <Eye size={14} /> : <EyeOff size={14} />}
              {showPricing ? "On (Visible)" : "Off (Hidden)"}
            </button>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-white">Availability Status Preference</p>
              <p className="mt-0.5 text-xs text-white/45">
                Save whether {siteConfig.name} is currently accepting new client projects.
              </p>
            </div>
            <button
              type="button"
              disabled={saving || !settings}
              onClick={() => void onUpdate({ availableForWork: !availableForWork })}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                availableForWork
                  ? "bg-primary-500/20 text-primary-300 hover:bg-primary-500/30"
                  : "border border-white/15 bg-white/[0.05] text-white/75 hover:bg-white/[0.1]"
              }`}
            >
              <span
                className={`size-2 rounded-full ${availableForWork ? "bg-green-400" : "bg-white/30"}`}
              />
              {availableForWork ? "Available for Work" : "Booked Out"}
            </button>
          </div>
        </div>
      </div>

      {/* Site Tagline */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <h2 className="font-heading text-base font-semibold">Saved Brand Tagline</h2>
        <p className="mt-1 text-xs text-white/45">
          Store your active agency tagline for quick reference across updates.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            maxLength={140}
            value={taglineValue}
            onChange={(e) => setTaglineDraft(e.target.value)}
            className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none transition focus:border-primary-400/50"
            placeholder="Enter brand tagline"
          />
          <button
            type="button"
            disabled={saving || !taglineValue.trim()}
            onClick={() => void onUpdate({ siteTagline: taglineValue.trim() })}
            className="shrink-0 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Tagline"}
          </button>
        </div>
      </div>

      {/* Contact Info & SEO Reference */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          <h2 className="font-heading text-base font-semibold">Business Contact Details</h2>
          <p className="mt-1 text-xs text-white/45">
            Active details configured in <code className="rounded bg-white/10 px-1">src/config/site.ts</code>
          </p>
          <div className="mt-4 space-y-3 text-sm text-white/75">
            <div className="flex items-center gap-2.5">
              <Mail size={15} className="shrink-0 text-primary-400" />
              <span className="break-all">{siteConfig.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MessageCircle size={15} className="shrink-0 text-primary-400" />
              <span>{siteConfig.phoneInternationalDisplay}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin size={15} className="shrink-0 text-primary-400" />
              <span>{siteConfig.location}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
            <Search size={15} className="text-secondary-400" />
            SEO &amp; Indexing Check
          </h2>
          <p className="mt-1 text-xs text-white/45">
            Quick links to verify your live metadata and crawler endpoints.
          </p>
          <div className="mt-4 grid gap-2 text-xs">
            {[
              { label: "XML Sitemap", href: "/sitemap.xml" },
              { label: "Robots.txt", href: "/robots.txt" },
              { label: "OpenGraph Preview Image", href: "/opengraph-image" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3.5 py-2.5 text-white/80 transition hover:bg-white/[0.07]"
              >
                <span>{item.label}</span>
                <ExternalLink size={12} className="text-primary-400" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Storage & Security Notice */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
            <Database size={15} className="text-primary-400" />
            Storage Mode
          </h2>
          <p className="mt-2 text-xs leading-6 text-white/60">
            Active backend:{" "}
            <strong className="uppercase text-white">
              {persistence ?? "detecting"}
            </strong>
            . On Vercel, add{" "}
            <code className="rounded bg-white/10 px-1">UPSTASH_REDIS_REST_URL</code> and{" "}
            <code className="rounded bg-white/10 px-1">UPSTASH_REDIS_REST_TOKEN</code>{" "}
            (from Vercel Marketplace → Upstash Redis) so real analytics and the Pricing toggle persist permanently across all serverless instances.
          </p>
        </div>

        <div className="rounded-2xl border border-secondary-500/25 bg-secondary-500/[0.05] p-5 sm:p-6">
          <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold text-secondary-300">
            <ShieldAlert size={15} />
            Security Note
          </h2>
          <p className="mt-2 text-xs leading-6 text-white/60">
            Admin login currently uses client-side session storage (demo mode). Before using this panel for sensitive production controls, move authentication to server-side HTTP-only cookies with environment-stored credentials.
          </p>
        </div>
      </div>
    </div>
  );
}
