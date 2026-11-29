import type { Metadata } from "next";
import { AboutHero } from "@/components/about/AboutHero";

import { MissionVision } from "@/components/about/MissionVision";
import { WhatWeBring } from "@/components/about/WhatWeBring";
import { DesignToolkit } from "@/components/home/DesignToolkit";
import { AboutCta } from "@/components/about/AboutCta";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about S Solutions — the studio behind our web, Shopify and performance-marketing work, and the mission and vision that guide it.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main id="main-content" className="bg-bg">
      <AboutHero />

      <MissionVision />
      <WhatWeBring />
      <DesignToolkit />
      <AboutCta />
    </main>
  );
}
