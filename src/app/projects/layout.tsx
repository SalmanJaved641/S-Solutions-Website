import type { Metadata } from "next";

const description =
  "Explore Me4Tech's portfolio of websites, Shopify stores, mobile apps and growth campaigns delivered for clients.";

export const metadata: Metadata = {
  title: "Projects",
  description,
  alternates: { canonical: "/projects" },
  openGraph: {
    url: "/projects",
    title: "Me4Tech Projects — Web, Shopify, App & Marketing Portfolio",
    description,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Me4Tech — digital agency for web, commerce, apps and growth" }],
  },
};

export default function ProjectsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
