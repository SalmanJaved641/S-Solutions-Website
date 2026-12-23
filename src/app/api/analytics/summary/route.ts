import { buildAnalyticsSummary, clearAnalyticsEvents, getAllEvents } from "@/lib/site-store";
import type { AnalyticsRange } from "@/lib/analytics-types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawRange = searchParams.get("range");
  const range: AnalyticsRange =
    rawRange === "24h" || rawRange === "12m" ? rawRange : "7d";

  const { events, persistence } = await getAllEvents();
  const summary = buildAnalyticsSummary(events, persistence, range);

  return Response.json(summary, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function DELETE() {
  const persistence = await clearAnalyticsEvents();
  return Response.json(
    { ok: true, persistence },
    { headers: { "Cache-Control": "no-store" } }
  );
}
