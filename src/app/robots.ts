import type { MetadataRoute } from "next";
import { canonicalSiteUrl } from "@/config/site";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] }, sitemap: `${canonicalSiteUrl}/sitemap.xml` }; }
