import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSiteSettings, updateSiteSettings } from "@/lib/site-store";

const patchSchema = z.object({
  showPricing: z.boolean().optional(),
  availableForWork: z.boolean().optional(),
  siteTagline: z.string().trim().min(1).max(140).optional(),
});

export async function GET() {
  const result = await getSiteSettings();
  return Response.json(result, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, message: "Invalid settings payload.", errors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const result = await updateSiteSettings(parsed.data);
  try {
    revalidatePath("/");
  } catch {
    /* ignore in edge cases */
  }

  return Response.json(
    { ok: true, ...result },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
