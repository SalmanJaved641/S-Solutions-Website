import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { siteConfig } from "@/config/site";
import type {
  AnalyticsEvent,
  AnalyticsRange,
  AnalyticsSummary,
  DeviceType,
  PersistenceMode,
  SiteSettings,
  SiteSettingsPatch,
  SocialLinksPatch,
  SourceCategory,
} from "./analytics-types";

const SETTINGS_KEY = "me4tech:settings:v1";
const EVENTS_KEY = "me4tech:analytics:events:v1";
const MAX_EVENTS = 5000;
const LIVE_WINDOW_MS = 3 * 60 * 1000;
const DATA_DIR = path.join(process.cwd(), ".data");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");
const EVENTS_FILE = path.join(DATA_DIR, "analytics.json");

export const DEFAULT_SETTINGS: SiteSettings = {
  showPricing: false,
  availableForWork: true,
  siteTagline: "We Build, Market & Scale Brands From 0x to 3x.",
  socialLinks: { ...siteConfig.social },
  updatedAt: new Date(0).toISOString(),
};

declare global {
  var __me4techSettings: SiteSettings | undefined;
  var __me4techEvents: AnalyticsEvent[] | undefined;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function getPersistenceMode(): PersistenceMode {
  if (getRedisConfig()) return "redis";
  if (process.env.VERCEL) return "memory";
  return "file";
}

async function redisCommand<T = unknown>(args: (string | number)[]): Promise<T | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = (await res.json()) as { result: T };
  return data.result;
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile(filePath: string, value: unknown): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(filePath, JSON.stringify(value), "utf8");
}

function normalizeSocialUrl(
  value: unknown,
  fallback: string
): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim().slice(0, 300);
  if (!trimmed) return "";
  if (!/^https?:\/\//i.test(trimmed)) return fallback;
  return trimmed;
}
function normalizeSocialLinks(input?: Partial<SiteSettings["socialLinks"]> | null): SiteSettings["socialLinks"] {
  const fallback = DEFAULT_SETTINGS.socialLinks;
  const patch = (input ?? {}) as SocialLinksPatch;
  return {
    facebook: normalizeSocialUrl(patch.facebook, fallback.facebook),
    instagram: normalizeSocialUrl(patch.instagram, fallback.instagram),
    tiktok: normalizeSocialUrl(patch.tiktok, fallback.tiktok),
    linkedin: normalizeSocialUrl(patch.linkedin, fallback.linkedin),
  };
}
function normalizeSettings(input?: Partial<SiteSettings> | null): SiteSettings {
  return {
    showPricing: typeof input?.showPricing === "boolean" ? input.showPricing : DEFAULT_SETTINGS.showPricing,
    availableForWork:
      typeof input?.availableForWork === "boolean"
        ? input.availableForWork
        : DEFAULT_SETTINGS.availableForWork,
    siteTagline:
      typeof input?.siteTagline === "string" && input.siteTagline.trim()
        ? input.siteTagline.trim().slice(0, 140)
        : DEFAULT_SETTINGS.siteTagline,
    socialLinks: normalizeSocialLinks(input?.socialLinks),
    updatedAt: typeof input?.updatedAt === "string" ? input.updatedAt : DEFAULT_SETTINGS.updatedAt,
  };
}

export async function getSiteSettings(): Promise<{ settings: SiteSettings; persistence: PersistenceMode }> {
  const mode = getPersistenceMode();
  if (mode === "redis") {
    try {
      const raw = await redisCommand<string | null>(["GET", SETTINGS_KEY]);
      const parsed = raw ? (JSON.parse(raw) as Partial<SiteSettings>) : null;
      return { settings: normalizeSettings(parsed), persistence: mode };
    } catch {
      return { settings: normalizeSettings(globalThis.__me4techSettings), persistence: "memory" };
    }
  }
  if (mode === "file") {
    const parsed = await readJsonFile<Partial<SiteSettings> | null>(SETTINGS_FILE, null);
    return { settings: normalizeSettings(parsed), persistence: mode };
  }
  return { settings: normalizeSettings(globalThis.__me4techSettings), persistence: mode };
}

export async function updateSiteSettings(
  patch: SiteSettingsPatch
): Promise<{ settings: SiteSettings; persistence: PersistenceMode }> {
  const { settings: current } = await getSiteSettings();
  const next: SiteSettings = normalizeSettings({
    ...current,
    ...patch,
    socialLinks: { ...current.socialLinks, ...(patch.socialLinks ?? {}) },
    updatedAt: new Date().toISOString(),
  });
  const mode = getPersistenceMode();
  if (mode === "redis") {
    try {
      await redisCommand(["SET", SETTINGS_KEY, JSON.stringify(next)]);
      globalThis.__me4techSettings = next;
      return { settings: next, persistence: mode };
    } catch {
      globalThis.__me4techSettings = next;
      return { settings: next, persistence: "memory" };
    }
  }
  if (mode === "file") {
    try {
      await writeJsonFile(SETTINGS_FILE, next);
      globalThis.__me4techSettings = next;
      return { settings: next, persistence: mode };
    } catch {
      globalThis.__me4techSettings = next;
      return { settings: next, persistence: "memory" };
    }
  }
  globalThis.__me4techSettings = next;
  return { settings: next, persistence: mode };
}

export async function getAllEvents(): Promise<{ events: AnalyticsEvent[]; persistence: PersistenceMode }> {
  const mode = getPersistenceMode();
  if (mode === "redis") {
    try {
      const items = await redisCommand<string[] | null>(["LRANGE", EVENTS_KEY, 0, MAX_EVENTS - 1]);
      if (!Array.isArray(items)) return { events: [], persistence: mode };
      const parsed: AnalyticsEvent[] = [];
      for (const item of items) {
        try {
          parsed.push(JSON.parse(item) as AnalyticsEvent);
        } catch {
          /* skip malformed */
        }
      }
      return { events: parsed, persistence: mode };
    } catch {
      return { events: globalThis.__me4techEvents ?? [], persistence: "memory" };
    }
  }
  if (mode === "file") {
    const events = await readJsonFile<AnalyticsEvent[]>(EVENTS_FILE, []);
    return { events: Array.isArray(events) ? events : [], persistence: mode };
  }
  return { events: globalThis.__me4techEvents ?? [], persistence: mode };
}

export async function appendAnalyticsEvent(event: AnalyticsEvent): Promise<PersistenceMode> {
  const mode = getPersistenceMode();
  if (mode === "redis") {
    try {
      await redisCommand(["LPUSH", EVENTS_KEY, JSON.stringify(event)]);
      await redisCommand(["LTRIM", EVENTS_KEY, 0, MAX_EVENTS - 1]);
      return mode;
    } catch {
      /* fallback to memory */
    }
  }
  if (mode === "file") {
    try {
      const existing = await readJsonFile<AnalyticsEvent[]>(EVENTS_FILE, []);
      const next = [event, ...(Array.isArray(existing) ? existing : [])].slice(0, MAX_EVENTS);
      await writeJsonFile(EVENTS_FILE, next);
      return mode;
    } catch {
      /* fallback to memory */
    }
  }
  const existing = globalThis.__me4techEvents ?? [];
  globalThis.__me4techEvents = [event, ...existing].slice(0, MAX_EVENTS);
  return "memory";
}

export async function clearAnalyticsEvents(): Promise<PersistenceMode> {
  const mode = getPersistenceMode();
  globalThis.__me4techEvents = [];
  if (mode === "redis") {
    try {
      await redisCommand(["DEL", EVENTS_KEY]);
      return mode;
    } catch {
      return "memory";
    }
  }
  if (mode === "file") {
    try {
      await writeJsonFile(EVENTS_FILE, []);
      return mode;
    } catch {
      return "memory";
    }
  }
  return mode;
}

export function parseUserAgent(ua: string): { device: DeviceType; browser: string; os: string } {
  const s = ua.toLowerCase();
  let device: DeviceType = "desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) device = "tablet";
  else if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) device = "mobile";

  let browser = "Other";
  if (s.includes("edg/")) browser = "Edge";
  else if (s.includes("opr/") || s.includes("opera")) browser = "Opera";
  else if (s.includes("chrome/") && !s.includes("edg/")) browser = "Chrome";
  else if (s.includes("safari/") && !s.includes("chrome/")) browser = "Safari";
  else if (s.includes("firefox/")) browser = "Firefox";

  let os = "Other";
  if (s.includes("windows")) os = "Windows";
  else if (s.includes("android")) os = "Android";
  else if (s.includes("iphone") || s.includes("ipad") || s.includes("ipod")) os = "iOS";
  else if (s.includes("mac os x") || s.includes("macintosh")) os = "macOS";
  else if (s.includes("linux")) os = "Linux";

  return { device, browser, os };
}

export function parseReferrer(
  rawReferrer: string | undefined,
  ownHost: string,
  utmSource?: string,
  utmMedium?: string
): { source: string; category: SourceCategory } {
  if (utmSource && utmSource.trim()) {
    const clean = utmSource.trim().toLowerCase();
    const med = (utmMedium ?? "").toLowerCase();
    if (med.includes("organic") || /^(google|bing|duckduckgo|yahoo|yandex|baidu)$/.test(clean)) {
      return { source: clean, category: "Organic Search" };
    }
    if (/^(facebook|fb|instagram|ig|tiktok|linkedin|twitter|x|youtube)$/.test(clean) || med.includes("social")) {
      return { source: clean, category: "Social" };
    }
    return { source: clean, category: "Campaign" };
  }

  if (!rawReferrer || !rawReferrer.trim()) {
    return { source: "direct", category: "Direct" };
  }

  try {
    const url = new URL(rawReferrer);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    const normalizedOwn = ownHost.replace(/^www\./, "").split(":")[0].toLowerCase();
    if (!host || host === normalizedOwn) {
      return { source: "direct", category: "Direct" };
    }
    if (/(google\.|bing\.com|duckduckgo\.com|yahoo\.com|yandex\.|baidu\.com|ecosia\.org)/.test(host)) {
      return { source: host, category: "Organic Search" };
    }
    if (/(instagram\.com|facebook\.com|l\.facebook\.com|m\.facebook\.com|tiktok\.com|linkedin\.com|lnkd\.in|t\.co|twitter\.com|x\.com|youtube\.com|wa\.me|whatsapp\.com)/.test(host)) {
      return { source: host, category: "Social" };
    }
    return { source: host, category: "Referral" };
  } catch {
    return { source: "direct", category: "Direct" };
  }
}

export function buildAnalyticsSummary(
  events: AnalyticsEvent[],
  persistence: PersistenceMode,
  range: AnalyticsRange
): AnalyticsSummary {
  const now = Date.now();
  const liveCutoff = now - LIVE_WINDOW_MS;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayCutoff = startOfToday.getTime();

  const rangeCutoff =
    range === "24h"
      ? now - 24 * 60 * 60 * 1000
      : range === "7d"
      ? now - 7 * 24 * 60 * 60 * 1000
      : now - 365 * 24 * 60 * 60 * 1000;

  // Live visitors across all recent events (including heartbeats)
  const liveSessionMap = new Map<string, { path: string; timestamp: number }>();
  for (const ev of events) {
    if (ev.timestamp >= liveCutoff) {
      const prev = liveSessionMap.get(ev.sessionId);
      if (!prev || ev.timestamp > prev.timestamp) {
        liveSessionMap.set(ev.sessionId, { path: ev.path, timestamp: ev.timestamp });
      }
    }
  }
  const livePageCounts = new Map<string, number>();
  for (const { path: p } of liveSessionMap.values()) {
    livePageCounts.set(p, (livePageCounts.get(p) ?? 0) + 1);
  }
  const livePages = Array.from(livePageCounts.entries())
    .map(([p, count]) => ({ path: p, count }))
    .sort((a, b) => b.count - a.count);

  const pageviewsAll = events.filter((e) => e.type === "pageview");
  const todayPv = pageviewsAll.filter((e) => e.timestamp >= todayCutoff);
  const rangePv = pageviewsAll.filter((e) => e.timestamp >= rangeCutoff);
  const rangeDurations = events.filter(
    (e) => e.type === "duration" && e.timestamp >= rangeCutoff && typeof e.durationMs === "number" && e.durationMs > 0
  );

  // Build time series buckets
  const seriesMap = new Map<string, { label: string; views: number; visitors: Set<string> }>();
  if (range === "24h") {
    for (let i = 23; i >= 0; i--) {
      const d = new Date(now - i * 60 * 60 * 1000);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}`;
      const label = `${String(d.getHours()).padStart(2, "0")}:00`;
      seriesMap.set(key, { label, views: 0, visitors: new Set() });
    }
    for (const ev of rangePv) {
      const d = new Date(ev.timestamp);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}`;
      const b = seriesMap.get(key);
      if (b) {
        b.views++;
        b.visitors.add(ev.visitorId);
      }
    }
  } else if (range === "7d") {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 24 * 60 * 60 * 1000);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const label = `${days[d.getDay()]} ${d.getDate()}`;
      seriesMap.set(key, { label, views: 0, visitors: new Set() });
    }
    for (const ev of rangePv) {
      const d = new Date(ev.timestamp);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const b = seriesMap.get(key);
      if (b) {
        b.views++;
        b.visitors.add(ev.visitorId);
      }
    }
  } else {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const base = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      seriesMap.set(key, { label: months[d.getMonth()], views: 0, visitors: new Set() });
    }
    for (const ev of rangePv) {
      const d = new Date(ev.timestamp);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const b = seriesMap.get(key);
      if (b) {
        b.views++;
        b.visitors.add(ev.visitorId);
      }
    }
  }

  const series = Array.from(seriesMap.values()).map((b) => ({
    label: b.label,
    views: b.views,
    visitors: b.visitors.size,
  }));

  // Sessions & behavior metrics
  const sessionEvents = new Map<string, AnalyticsEvent[]>();
  for (const ev of rangePv) {
    const list = sessionEvents.get(ev.sessionId) ?? [];
    list.push(ev);
    sessionEvents.set(ev.sessionId, list);
  }

  let bouncedSessions = 0;
  const landingMap = new Map<string, number>();
  const exitMap = new Map<string, number>();
  for (const list of sessionEvents.values()) {
    list.sort((a, b) => a.timestamp - b.timestamp);
    if (list.length === 1) bouncedSessions++;
    const first = list[0];
    const last = list[list.length - 1];
    landingMap.set(first.path, (landingMap.get(first.path) ?? 0) + 1);
    exitMap.set(last.path, (exitMap.get(last.path) ?? 0) + 1);
  }
  const totalSessions = sessionEvents.size;
  const bounceRate = totalSessions > 0 ? Math.round((bouncedSessions / totalSessions) * 100) : 0;
  const pagesPerSession = totalSessions > 0 ? Number((rangePv.length / totalSessions).toFixed(1)) : 0;

  // Duration stats
  const totalDurationMs = rangeDurations.reduce((sum, e) => sum + (e.durationMs ?? 0), 0);
  const avgDurationSec = rangeDurations.length > 0 ? Math.round(totalDurationMs / rangeDurations.length / 1000) : 0;

  const pageDurationMap = new Map<string, { total: number; count: number }>();
  for (const ev of rangeDurations) {
    const entry = pageDurationMap.get(ev.path) ?? { total: 0, count: 0 };
    entry.total += ev.durationMs ?? 0;
    entry.count += 1;
    pageDurationMap.set(ev.path, entry);
  }

  // Page performance
  const pageMap = new Map<string, { views: number; visitors: Set<string> }>();
  for (const ev of rangePv) {
    const entry = pageMap.get(ev.path) ?? { views: 0, visitors: new Set() };
    entry.views++;
    entry.visitors.add(ev.visitorId);
    pageMap.set(ev.path, entry);
  }
  const pages = Array.from(pageMap.entries())
    .map(([p, info]) => {
      const dur = pageDurationMap.get(p);
      const exits = exitMap.get(p) ?? 0;
      return {
        path: p,
        views: info.views,
        visitors: info.visitors.size,
        avgDurationSec: dur && dur.count > 0 ? Math.round(dur.total / dur.count / 1000) : 0,
        exitRate: info.views > 0 ? Math.min(100, Math.round((exits / info.views) * 100)) : 0,
      };
    })
    .sort((a, b) => b.views - a.views);

  // Page transitions (navigation flow)
  const transMap = new Map<string, { from: string; to: string; count: number }>();
  for (const ev of rangePv) {
    if (ev.prevPath && ev.prevPath !== ev.path) {
      const key = `${ev.prevPath} -> ${ev.path}`;
      const existing = transMap.get(key) ?? { from: ev.prevPath, to: ev.path, count: 0 };
      existing.count++;
      transMap.set(key, existing);
    }
  }
  const transitions = Array.from(transMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Device / Browser / OS breakdowns (per unique session first view to avoid skew)
  const firstSessionViews = Array.from(sessionEvents.values()).map((list) => list[0]);
  const baseCount = firstSessionViews.length;

  const countBy = (getter: (e: AnalyticsEvent) => string) => {
    const m = new Map<string, number>();
    for (const ev of firstSessionViews) {
      const key = getter(ev);
      m.set(key, (m.get(key) ?? 0) + 1);
    }
    return Array.from(m.entries())
      .map(([label, count]) => ({
        label,
        count,
        pct: baseCount > 0 ? Math.round((count / baseCount) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  };

  const devices = countBy((e) => e.device.charAt(0).toUpperCase() + e.device.slice(1));
  const browsers = countBy((e) => e.browser);
  const operatingSystems = countBy((e) => e.os);

  // City & Country breakdown (ONLY real incoming cities)
  const cityMap = new Map<string, { city: string; country: string; count: number }>();
  for (const ev of firstSessionViews) {
    if (!ev.city) continue;
    const key = `${ev.city}|${ev.country}`;
    const entry = cityMap.get(key) ?? { city: ev.city, country: ev.country, count: 0 };
    entry.count++;
    cityMap.set(key, entry);
  }
  const cities = Array.from(cityMap.values())
    .map((c) => ({
      ...c,
      pct: baseCount > 0 ? Math.round((c.count / baseCount) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  // Referrers & Source Categories (SEO insights)
  const refMap = new Map<string, { source: string; category: SourceCategory; count: number }>();
  const catMap = new Map<SourceCategory, number>();
  for (const ev of firstSessionViews) {
    const key = `${ev.source}|${ev.sourceCategory}`;
    const r = refMap.get(key) ?? { source: ev.source, category: ev.sourceCategory, count: 0 };
    r.count++;
    refMap.set(key, r);
    catMap.set(ev.sourceCategory, (catMap.get(ev.sourceCategory) ?? 0) + 1);
  }
  const referrers = Array.from(refMap.values())
    .map((r) => ({ ...r, pct: baseCount > 0 ? Math.round((r.count / baseCount) * 100) : 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const sourceCategories = Array.from(catMap.entries())
    .map(([category, count]) => ({
      category,
      count,
      pct: baseCount > 0 ? Math.round((count / baseCount) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const landingPages = Array.from(landingMap.entries())
    .map(([p, sessions]) => ({
      path: p,
      sessions,
      pct: totalSessions > 0 ? Math.round((sessions / totalSessions) * 100) : 0,
    }))
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 8);

  // UTM Campaigns
  const campMap = new Map<string, { name: string; source: string; medium: string; count: number }>();
  for (const ev of firstSessionViews) {
    if (!ev.utmCampaign && !ev.utmSource) continue;
    const name = ev.utmCampaign || ev.utmSource || "Campaign";
    const source = ev.utmSource || "-";
    const medium = ev.utmMedium || "-";
    const key = `${name}|${source}|${medium}`;
    const c = campMap.get(key) ?? { name, source, medium, count: 0 };
    c.count++;
    campMap.set(key, c);
  }
  const campaigns = Array.from(campMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const recent = pageviewsAll
    .slice(0, 15)
    .map((ev) => ({
      id: ev.id,
      path: ev.path,
      city: ev.city,
      country: ev.country,
      device: ev.device,
      browser: ev.browser,
      source: ev.source,
      timestamp: ev.timestamp,
    }));

  return {
    persistence,
    range,
    generatedAt: now,
    liveVisitors: liveSessionMap.size,
    livePages,
    todayViews: todayPv.length,
    todayVisitors: new Set(todayPv.map((e) => e.visitorId)).size,
    rangeViews: rangePv.length,
    rangeVisitors: new Set(rangePv.map((e) => e.visitorId)).size,
    totalViewsAllTime: pageviewsAll.length,
    totalSessions,
    avgDurationSec,
    bounceRate,
    pagesPerSession,
    series,
    pages,
    transitions,
    devices,
    browsers,
    operatingSystems,
    cities,
    referrers,
    sourceCategories,
    landingPages,
    campaigns,
    recent,
  };
}
