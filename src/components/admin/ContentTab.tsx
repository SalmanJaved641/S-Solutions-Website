"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Eye, EyeOff, FolderKanban, Layers, Share2 } from "lucide-react";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { siteConfig, type SocialLinks } from "@/config/site";
import type {
  SiteSettings,
  SiteSettingsPatch,
  SocialPlatform,
} from "@/lib/analytics-types";

const socialPlatforms: { key: SocialPlatform; label: string; placeholder: string }[] = [
  { key: "facebook", label: "Facebook URL", placeholder: "https://www.facebook.com/your-page" },
  { key: "instagram", label: "Instagram URL", placeholder: "https://www.instagram.com/your-profile" },
  { key: "tiktok", label: "TikTok URL", placeholder: "https://www.tiktok.com/@your-profile" },
  { key: "linkedin", label: "LinkedIn URL", placeholder: "https://www.linkedin.com/company/your-company" },
];

function initialSocialLinks(settings: SiteSettings | null): SocialLinks {
  if (settings?.socialLinks) return settings.socialLinks;
  return { ...siteConfig.social };
}

export function ContentTab({
  settings,
  saving,
  savedMsg,
  onUpdate,
}: {
  settings: SiteSettings | null;
  saving: boolean;
  savedMsg: string;
  onUpdate: (patch: SiteSettingsPatch) => Promise<void>;
}) {
  const showPricing = settings?.showPricing ?? false;
  const [socialDraft, setSocialDraft] = useState<SocialLinks | null>(null);
  const [socialError, setSocialError] = useState("");
  const currentSocial = socialDraft ?? initialSocialLinks(settings);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-secondary-400">
          Page Control
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Edit Content
        </h1>
        <p className="mt-1 text-sm text-muted">
          Control homepage section visibility and review live projects &amp; services.
        </p>
      </div>

      {/* Section Visibility: Pricing Toggle */}
      <div className="rounded-2xl border border-primary-400/25 bg-gradient-to-br from-primary-500/[0.08] to-white/[0.02] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-base font-semibold text-white">
                Homepage Pricing Section
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                  showPricing
                    ? "bg-green-500/20 text-green-300"
                    : "bg-white/10 text-white/60"
                }`}
              >
                {showPricing ? "Visible" : "Hidden"}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-white/65">
              Hide or unhide the Pricing section on the Home page anytime. Changes take effect immediately.
            </p>
          </div>

          <button
            type="button"
            disabled={saving || !settings}
            onClick={() => void onUpdate({ showPricing: !showPricing })}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
              showPricing
                ? "border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12]"
                : "bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-[0_8px_24px_rgba(31,111,219,0.3)] hover:brightness-110"
            }`}
          >
            {showPricing ? <EyeOff size={16} /> : <Eye size={16} />}
            {saving ? "Saving…" : showPricing ? "Hide Pricing" : "Show Pricing"}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3 text-xs text-white/50">
          <Link href="/" className="inline-flex items-center gap-1.5 text-primary-300 hover:underline">
            Preview Home Page
            <ExternalLink size={12} />
          </Link>
        </div>
      </div>

      {/* Social Media Links */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
          <Share2 size={16} className="text-primary-400" />
          Social Media Links
        </h2>
        <p className="mt-1 text-sm text-white/50">
          Edit the footer and Organization schema social URLs. Clear a field to hide that icon.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {socialPlatforms.map(({ key, label, placeholder }) => (
            <label key={key} className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/50">
                {label}
              </span>
              <input
                type="url"
                value={currentSocial[key]}
                placeholder={placeholder}
                onChange={(e) => {
                  setSocialError("");
                  setSocialDraft({ ...currentSocial, [key]: e.target.value });
                }}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none transition focus:border-primary-400/50"
              />
            </label>
          ))}
        </div>
        {socialError && (
          <p className="mt-3 text-xs text-red-300">{socialError}</p>
        )}
        {savedMsg && !socialError && (
          <p className="mt-3 text-xs text-green-300">{savedMsg}</p>
        )}
        <div className="mt-4">
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const invalid = socialPlatforms.some(
                ({ key }) => currentSocial[key].trim() !== "" && !/^https?:\/\//i.test(currentSocial[key].trim())
              );
              if (invalid) {
                setSocialError("Each URL must start with http:// or https:// (or be empty).");
                return;
              }
              setSocialError("");
              void onUpdate({
                socialLinks: {
                  facebook: currentSocial.facebook.trim(),
                  instagram: currentSocial.instagram.trim(),
                  tiktok: currentSocial.tiktok.trim(),
                  linkedin: currentSocial.linkedin.trim(),
                },
              });
            }}
            className="rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Social Links"}
          </button>
        </div>
      </div>

      {/* Live Projects inventory */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
            <FolderKanban size={16} className="text-primary-400" />
            Projects ({projects.length})
          </h2>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1 text-xs text-primary-300 hover:underline"
          >
            View All
            <ExternalLink size={12} />
          </Link>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.025] px-4 py-3 text-sm transition hover:bg-white/[0.06]"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-white/85">{p.name}</p>
                <p className="truncate text-xs text-white/40">{p.category}</p>
              </div>
              <ExternalLink size={13} className="shrink-0 text-white/35" />
            </Link>
          ))}
        </div>
      </div>

      {/* Live Services inventory */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
            <Layers size={16} className="text-secondary-400" />
            Services ({services.length})
          </h2>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-xs text-primary-300 hover:underline"
          >
            View Page
            <ExternalLink size={12} />
          </Link>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {services.map((s) => (
            <div
              key={s.id}
              className="rounded-xl bg-white/[0.025] px-4 py-3"
            >
              <p className="text-sm font-medium text-white/85">{s.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-white/45">{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
