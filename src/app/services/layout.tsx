import type { Metadata } from "next";
import { canonicalSiteUrl } from "@/config/site";
import { services } from "@/content/services";

const description =
  "Me4Tech builds custom websites, Shopify e-commerce stores, mobile apps and performance marketing campaigns for growing businesses.";

export const metadata: Metadata = {
  title: "Services",
  description,
  alternates: { canonical: "/services" },
  openGraph: {
    url: "/services",
    title: "Me4Tech Services — Web, Shopify, Apps & Performance Marketing",
    description,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Me4Tech — digital agency for web, commerce, apps and growth" }],
  },
};

const serviceTypes: Record<string, string> = {
  web: "Web Development",
  shopify: "E-Commerce Development",
  marketing: "Digital Marketing",
  apps: "Mobile App Development",
};

export default function ServicesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Service entities reference the existing Organization node (@id) from the
  // root layout graph instead of duplicating Organization/WebSite schemas.
  const serviceLd = {
    "@context": "https://schema.org",
    "@graph": services.map((service) => ({
      "@type": "Service",
      "@id": `${canonicalSiteUrl}/#service-${service.id}`,
      name: service.title,
      description: service.description,
      serviceType: serviceTypes[service.id] ?? service.title,
      url: `${canonicalSiteUrl}/services#service-${service.id}`,
      provider: { "@id": `${canonicalSiteUrl}/#organization` },
      areaServed: { "@type": "Country", name: "Pakistan" },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd).replace(/</g, "\\u003c") }}
      />
      {children}
    </>
  );
}

