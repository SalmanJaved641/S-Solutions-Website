import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { assets } from "@/config/assets";
import { canonicalSiteUrl } from "@/config/site";
import { getProjectBySlug, projectCategoryLabels, projects } from "@/content/projects";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ContactCta } from "@/components/home/ContactCta";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  const imageSrc = assets.projectImages[project.id];
  return {
    title: project.seoTitle,
    description: project.seoDescription,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: {
      type: "article",
      title: project.seoTitle,
      description: project.seoDescription,
      url: `/projects/${project.id}`,
      ...(imageSrc
        ? { images: [{ url: imageSrc, width: 1800, height: 900, alt: `${project.name} showcase` }] }
        : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const imageSrc = assets.projectImages[project.id];
  const categoryLabel = projectCategoryLabels[project.categorySlug];
  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const nextProject = projects[(currentIndex + 1) % projects.length];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalSiteUrl },
      { "@type": "ListItem", position: 2, name: "Projects", item: `${canonicalSiteUrl}/projects` },
      {
        "@type": "ListItem",
        position: 3,
        name: project.name,
        item: `${canonicalSiteUrl}/projects/${project.id}`,
      },
    ],
  };

  return (
    <main id="main-content" className="bg-bg pt-28 sm:pt-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }}
      />
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.03] px-4 py-2 text-xs font-medium text-white/75 transition hover:border-primary-400/40 hover:text-white"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All Projects
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary-400/25 bg-primary-500/10 px-3.5 py-1.5 font-mono text-[.62rem] uppercase tracking-[.16em] text-primary-400">
            {project.category}
          </span>
        </div>

        <header className="mt-8 max-w-4xl sm:mt-10">
          <h1 className="font-heading text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[.96] tracking-[-.05em]">
            {project.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted sm:mt-5 sm:text-lg sm:leading-8">
            {project.description}
          </p>
        </header>

        {imageSrc && (
          <div className="mt-8 sm:mt-10">
            <Image
              src={imageSrc}
              alt={`${project.name} project showcase`}
              width={1800}
              height={900}
              priority
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="aspect-[1800/900] w-full rounded-3xl border border-white/10 object-cover shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
            />
          </div>
        )}

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[1.35fr_.85fr] lg:gap-12">
          <div className="space-y-10">
            <section aria-labelledby="overview-heading">
              <h2 id="overview-heading" className="font-heading text-2xl font-semibold tracking-[-.03em] sm:text-3xl">
                Project Overview
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
                {project.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>

            <section aria-labelledby="deliverables-heading">
              <h2 id="deliverables-heading" className="font-heading text-2xl font-semibold tracking-[-.03em] sm:text-3xl">
                What We Delivered
              </h2>
              <ul className="mt-5 grid gap-3.5">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[.025] p-4 text-sm leading-6 text-white/80 sm:text-[.95rem]"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary-400" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-white/[.03] p-6 sm:p-7">
              <p className="font-mono text-[.62rem] uppercase tracking-[.18em] text-secondary-400">
                Quick View
              </p>
              <dl className="mt-4 space-y-4 border-b border-white/10 pb-5 text-sm">
                <div>
                  <dt className="font-mono text-[.6rem] uppercase tracking-[.14em] text-white/45">Category</dt>
                  <dd className="mt-1 font-medium text-white">{categoryLabel}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[.6rem] uppercase tracking-[.14em] text-white/45">Focus</dt>
                  <dd className="mt-1 font-medium text-white">{project.category}</dd>
                </div>
              </dl>

              <div className="mt-5">
                <p className="font-mono text-[.6rem] uppercase tracking-[.14em] text-white/45">
                  Key Benefits
                </p>
                <ul className="mt-3 space-y-2.5 text-sm leading-6 text-white/75">
                  {project.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary-400" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <p className="font-mono text-[.6rem] uppercase tracking-[.14em] text-white/45">
                  Capabilities &amp; Tags
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/12 bg-white/[.04] px-3 py-1.5 font-mono text-[.58rem] uppercase tracking-[.12em] text-white/75"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7">
                <Button href="/contact" className="w-full" icon={<ArrowUpRight size={16} />}>
                  Start a similar project
                </Button>
              </div>
            </div>

            {nextProject && (
              <Link
                href={`/projects/${nextProject.id}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[.02] p-5 transition hover:border-primary-400/35 hover:bg-white/[.04]"
              >
                <div>
                  <span className="font-mono text-[.58rem] uppercase tracking-[.16em] text-white/45">
                    Next Project
                  </span>
                  <p className="mt-1 font-heading text-lg font-semibold text-white group-hover:text-primary-400">
                    {nextProject.name}
                  </p>
                </div>
                <ArrowUpRight className="size-5 shrink-0 text-white/50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-400" />
              </Link>
            )}
          </aside>
        </div>
      </Container>

      <div className="mt-10">
        <ContactCta />
      </div>
    </main>
  );
}