import { z } from "zod";
import { appendAnalyticsEvent, parseReferrer, parseUserAgent } from "@/lib/site-store";
import type { AnalyticsEvent } from "@/lib/analytics-types";

const trackSchema = z.object({
  type: z.enum(["pageview", "heartbeat", "duration"]),
  path: z.string().min(1).max(200),
  prevPath: z.string().max(200).optional(),
  sessionId: z.string().min(4).max(80),
  visitorId: z.string().min(4).max(80),
  durationMs: z.number().finite().min(0).max(30 * 60 * 1000).optional(),
  referrer: z.string().max(500).optional(),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(120).optional(),
});

function safeDecode(value: string | null): string {
  if (!value) return "";
  try {
    return decodeURIComponent(value).trim();
  } catch {
    return value.trim();
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const data = parsed.data;
  if (data.path.startsWith("/admin") || data.path.startsWith("/api")) {
    return Response.json({ ok: true, ignored: true });
  }

  const ua = request.headers.get("user-agent") ?? "";
  if (/bot|crawler|spider|preview|lighthouse|pingdom|uptime/i.test(ua)) {
    return Response.json({ ok: true, ignored: true });
  }

  const { device, browser, os } = parseUserAgent(ua);
  const host = request.headers.get("host") ?? "";
  const { source, category } = parseReferrer(
    data.referrer,
    host,
    data.utmSource,
    data.utmMedium
  );

  // Extract real city/country from Vercel / Cloudflare edge geo headers
  const rawCity =
    safeDecode(request.headers.get("x-vercel-ip-city")) ||
    safeDecode(request.headers.get("cf-ipcity"));
  const rawCountry =
    safeDecode(request.headers.get("x-vercel-ip-country")) ||
    safeDecode(request.headers.get("cf-ipcountry"));
  const rawRegion = safeDecode(request.headers.get("x-vercel-ip-country-region"));

  const isLocal = host.includes("localhost") || host.includes("127.0.0.1");
  const city = rawCity || (isLocal ? "Localhost (Dev)" : "");
  const country = rawCountry || (isLocal ? "LOCAL" : "");

  const event: AnalyticsEvent = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    type: data.type,
    path: data.path.split("?")[0] || "/",
    prevPath: data.prevPath ? data.prevPath.split("?")[0] : undefined,
    sessionId: data.sessionId,
    visitorId: data.visitorId,
    timestamp: Date.now(),
    durationMs: data.durationMs ? Math.round(data.durationMs) : undefined,
    referrer: data.referrer || undefined,
    source,
    sourceCategory: category,
    utmSource: data.utmSource || undefined,
    utmMedium: data.utmMedium || undefined,
    utmCampaign: data.utmCampaign || undefined,
    device,
    browser,
    os,
    city,
    country,
    region: rawRegion || undefined,
  };

  const persistence = await appendAnalyticsEvent(event);
  return Response.json({ ok: true, persistence }, { headers: { "Cache-Control": "no-store" } });
}
