import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { projects, type ProjectCategory } from "@/content/projects";
import { assets } from "@/config/assets";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FlipCard } from "@/components/ui/FlipCard";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectVisual } from "./ProjectVisual";

export function ProjectsGrid({ page = false, category }: { page?: boolean; category?: ProjectCategory }) {
  const filtered = category ? projects.filter((project) => project.categorySlug === category) : projects;
  const list = page ? filtered : filtered.slice(0, 6);
  return (
    <section id="projects" className="section-space bg-bg">
      <Container>
        {!page && (
          <Reveal>
            <SectionHeading eyebrow="PROJECTS" title="Projects" />
          </Reveal>
        )}
        <div className={page ? "grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5" : "mt-14 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5"}>
          {list.map((project, index) => {
            const imageSrc = assets.projectImages[project.id];
            return (
              <Reveal key={project.id}>
                <FlipCard
                  label={project.name}
                  href={`/projects/${project.id}`}
                  className="h-[15rem] sm:h-[17.5rem] lg:h-[19.5rem]"
                  front={
                    <span className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[.035] p-2 sm:p-3">
                      {imageSrc ? (
                        <Image
                          src={imageSrc}
                          alt={`${project.name} project`}
                          width={1800}
                          height={900}
                          sizes="(min-width: 1024px) 31vw, 48vw"
                          className="min-h-0 w-full flex-1 rounded-2xl object-cover"
                        />
                      ) : (
                        <ProjectVisual index={index} />
                      )}
                      <span className="shrink-0 px-1.5 pt-2.5 pb-0.5 sm:px-2 sm:pt-3 sm:pb-1">
                        <span className="block truncate font-heading text-xs font-semibold sm:text-base lg:text-lg">
                          {project.name}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[.5rem] uppercase tracking-[.12em] text-primary-400 sm:text-[.58rem]">
                          {project.category}
                        </span>
                      </span>
                    </span>
                  }
                  back={
                    <span className="flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-primary-400/25 bg-[#07172f] p-3.5 sm:p-6">
                      <span>
                        <span className="block font-heading text-sm font-semibold leading-snug sm:text-xl lg:text-2xl">
                          {project.name}
                        </span>
                        <span className="mt-1.5 line-clamp-3 block text-[11px] leading-[1.42] text-white/75 sm:mt-2.5 sm:line-clamp-4 sm:text-xs sm:leading-5 lg:text-sm lg:leading-6">
                          {project.description}
                        </span>
                      </span>
                      <span className="mt-2 flex flex-col items-start gap-2.5 sm:mt-3 sm:gap-3">
                        <span className="flex flex-wrap gap-1.5 sm:gap-2">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/10 bg-white/[.03] px-2 py-0.5 font-mono text-[.48rem] uppercase tracking-[.08em] text-white/65 sm:px-2.5 sm:py-1 sm:text-[.55rem]"
                            >
                              {tag}
                            </span>
                          ))}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary-400/40 bg-primary-500/20 px-3 py-1 text-[11px] font-semibold text-white transition group-hover:bg-primary-500 sm:px-3.5 sm:py-1.5 sm:text-xs">
                          View Project
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                  }
                />
              </Reveal>
            );
          })}
        </div>
        {!page && (
          <div className="mt-9 flex justify-center">
            <Button href="/projects" variant="glass" icon={<ArrowUpRight size={16} />}>
              View all projects
            </Button>
          </div>
        )}
      </Container>
    </section>
  );
}
