import type { Metadata } from "next";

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

export default function ServicesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
