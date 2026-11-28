import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Tag } from "@/components/ui/Tag";
import { ProjectsGrid } from "@/components/home/ProjectsGrid";
import { ContactCta } from "@/components/home/ContactCta";
import { projectCategoryLabels, type ProjectCategory } from "@/content/projects";

export const metadata: Metadata = { title: "Projects", description: "Explore selected web, Shopify, mobile app, and performance marketing projects built by S Solutions.", alternates: { canonical: "/projects" } };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const active = category && Object.hasOwn(projectCategoryLabels, category) ? (category as ProjectCategory) : undefined;
  return <main id="main-content" className="bg-bg pt-36"><Container><Tag>PROJECTS</Tag><h1 className="mt-7 font-heading text-[clamp(3.4rem,8vw,7rem)] font-semibold leading-[.9] tracking-[-.065em]">Our Projects</h1><p className="mt-6 max-w-2xl text-base leading-8 text-muted">Selected websites, Shopify stores, mobile apps, and growth campaigns built to help businesses scale.</p>{active && <div className="mt-6 flex flex-wrap items-center gap-3"><span className="inline-flex items-center rounded-full border border-primary-400/30 bg-primary-500/10 px-4 py-2 text-xs text-primary-400">Showing {projectCategoryLabels[active]}</span><Link href="/projects" className="inline-flex items-center rounded-full border border-white/10 bg-white/[.03] px-4 py-2 text-xs text-white/70 transition hover:border-white/30 hover:text-white">View all projects</Link></div>}</Container><ProjectsGrid page category={active} /><ContactCta /></main>;
}
