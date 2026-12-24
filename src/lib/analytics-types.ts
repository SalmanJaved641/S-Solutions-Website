export type PersistenceMode = "redis" | "file" | "memory";
export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "linkedin";
export type SocialLinksPatch = Partial<Record<SocialPlatform, string>>;
export interface SiteSettingsPatch {
  showPricing?: boolean;
  availableForWork?: boolean;
  siteTagline?: string;
  socialLinks?: SocialLinksPatch;
}

export type DeviceType = "desktop" | "mobile" | "tablet";
export type SourceCategory = "Organic Search" | "Social" | "Direct" | "Referral" | "Campaign";
export type AnalyticsRange = "24h" | "7d" | "12m";

export interface SiteSettings {
  showPricing: boolean;
  availableForWork: boolean;
  siteTagline: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    tiktok: string;
    linkedin: string;
  };
  updatedAt: string;
}

export interface AnalyticsEvent {
  id: string;
  type: "pageview" | "heartbeat" | "duration";
  path: string;
  prevPath?: string;
  sessionId: string;
  visitorId: string;
  timestamp: number;
  durationMs?: number;
  referrer?: string;
  source: string;
  sourceCategory: SourceCategory;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  device: DeviceType;
  browser: string;
  os: string;
  city: string;
  country: string;
  region?: string;
}

export interface SeriesPoint {
  label: string;
  visitors: number;
  views: number;
}

export interface AnalyticsSummary {
  persistence: PersistenceMode;
  range: AnalyticsRange;
  generatedAt: number;
  liveVisitors: number;
  livePages: { path: string; count: number }[];
  todayViews: number;
  todayVisitors: number;
  rangeViews: number;
  rangeVisitors: number;
  totalViewsAllTime: number;
  totalSessions: number;
  avgDurationSec: number;
  bounceRate: number;
  pagesPerSession: number;
  series: SeriesPoint[];
  pages: {
    path: string;
    views: number;
    visitors: number;
    avgDurationSec: number;
    exitRate: number;
  }[];
  transitions: {
    from: string;
    to: string;
    count: number;
  }[];
  devices: {
    label: string;
    count: number;
    pct: number;
  }[];
  browsers: {
    label: string;
    count: number;
    pct: number;
  }[];
  operatingSystems: {
    label: string;
    count: number;
    pct: number;
  }[];
  cities: {
    city: string;
    country: string;
    count: number;
    pct: number;
  }[];
  referrers: {
    source: string;
    category: SourceCategory;
    count: number;
    pct: number;
  }[];
  sourceCategories: {
    category: SourceCategory;
    count: number;
    pct: number;
  }[];
  landingPages: {
    path: string;
    sessions: number;
    pct: number;
  }[];
  campaigns: {
    name: string;
    source: string;
    medium: string;
    count: number;
  }[];
  recent: {
    id: string;
    path: string;
    city: string;
    country: string;
    device: DeviceType;
    browser: string;
    source: string;
    timestamp: number;
  }[];
}
