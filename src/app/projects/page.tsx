"use client";

import { useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { ProjectsGrid } from "@/components/home/ProjectsGrid";
import { ContactCta } from "@/components/home/ContactCta";
import { projectCategoryLabels, type ProjectCategory } from "@/content/projects";

const categories: { label: string; value: ProjectCategory | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Web Development", value: "websites" },
  { label: "Shopify E-Commerce", value: "shopify" },
  { label: "App Development", value: "apps" },
  { label: "Performance Marketing", value: "marketing" },
];

export default function ProjectsPage() {
  const [active, setActive] = useState<ProjectCategory | "all">("all");
  const category = active === "all" ? undefined : active;

  return (
    <main id="main-content" className="bg-bg pt-36">
      <Container>
        <h1 className="font-heading text-[clamp(3.4rem,8vw,7rem)] font-semibold leading-[.9] tracking-[-.065em]">
          Our Projects
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-muted">
          Selected websites, Shopify stores, mobile apps, and growth campaigns
          built to help businesses scale.
        </p>

        {/* Category filter bar */}
        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActive(cat.value)}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                active === cat.value
                  ? "border-primary-400/40 bg-primary-500/15 text-primary-400"
                  : "border-white/10 bg-white/[.03] text-white/60 hover:border-white/25 hover:text-white/80"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </Container>

      <ProjectsGrid page category={category} />
      <ContactCta />
    </main>
  );
}

