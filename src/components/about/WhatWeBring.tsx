"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Code2, Megaphone, RotateCcw, ShoppingBag, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";

interface Area {
  index: string;
  title: string;
  description: string;
  back: string;
  icon: LucideIcon;
  tags: string[];
  href: string;
}

const areas: Area[] = [
  {
    index: "01",
    title: "Shopify & E-Commerce",
    description:
      "We build professional Shopify stores designed to provide excellent shopping experiences and support business growth.",
    back: "Stores engineered end to end — architecture, custom themes and checkout tuned to convert.",
    icon: ShoppingBag,
    tags: ["Store Architecture", "Custom Themes", "Conversion Focus"],
    href: "/projects?category=shopify",
  },
  {
    index: "02",
    title: "Web Development",
    description:
      "We create modern, responsive, high-performance websites tailored to business requirements.",
    back: "Fast, responsive sites and web products built on modern, maintainable code.",
    icon: Code2,
    tags: ["Next.js & React", "Responsive Layouts", "High Performance"],
    href: "/projects?category=websites",
  },
  {
    index: "03",
    title: "Performance Marketing",
    description:
      "We help businesses reach their target audiences and grow through strategic Meta advertising and performance-driven campaigns.",
    back: "Meta campaigns structured, tested and scaled around measurable return.",
    icon: Megaphone,
    tags: ["Meta Advertising", "Audience Strategy", "Campaign Scaling"],
    href: "/projects?category=marketing",
  },
];

function BringCard({ area }: { area: Area }) {
  const [flipped, setFlipped] = useState(false);
  const frontRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const Icon = area.icon;
  const flipTo = (value: boolean) => {
    setFlipped(value);
    (value ? backRef : frontRef).current?.focus();
  };

  return (
    <div className={cn("flip-card group relative h-[24rem] sm:h-[23rem]", flipped && "is-flipped")}>
      <div className="flip-card-inner h-full">
        <button
          ref={frontRef}
          type="button"
          tabIndex={flipped ? -1 : 0}
          onClick={() => flipTo(true)}
          aria-label={`${area.title}. Show details and related projects.`}
          className="flip-face block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
        >
          <span className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-7 transition duration-300 group-hover:border-primary-400/35 group-hover:bg-white/[0.05] sm:p-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-10 size-36 rounded-full bg-primary-500/10 blur-2xl transition duration-500 group-hover:bg-primary-500/20"
            />
            <span className="relative block">
              <span className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-primary-500/12 text-primary-400 transition-transform duration-300 group-hover:scale-105">
                  <Icon size={22} />
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-secondary-400">
                  {area.index}
                </span>
              </span>
              <span className="mt-6 block font-heading text-xl font-semibold text-white sm:text-2xl">
                {area.title}
              </span>
              <span className="mt-3 block text-sm leading-7 text-muted">
                {area.description}
              </span>
            </span>
            <span className="relative mt-7 flex flex-wrap gap-2 border-t border-white/5 pt-5">
              {area.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-white/60"
                >
                  {tag}
                </span>
              ))}
            </span>
          </span>
        </button>

        <div className="flip-face flip-back flex h-full flex-col justify-between rounded-3xl border border-primary-400/30 bg-[#081a37] p-7 sm:p-8">
          <div className="flex items-start justify-between">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary-500/15 text-primary-400 shadow-[0_0_24px_rgba(59,140,240,0.18)]">
              <Icon size={30} />
            </span>
            <button
              ref={backRef}
              type="button"
              tabIndex={flipped ? 0 : -1}
              onClick={() => flipTo(false)}
              aria-label={`Flip ${area.title} card back`}
              className="grid size-9 place-items-center rounded-full border border-white/15 text-white/60 transition hover:border-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              <RotateCcw size={15} />
            </button>
          </div>

          <div>
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-secondary-400">
              {area.index} / Capability
            </span>
            <h3 className="mt-3 font-heading text-xl font-semibold text-white sm:text-2xl">
              {area.title}
            </h3>
            <p className="mt-3 text-sm leading-7 text-white/70">{area.back}</p>
          </div>

          <Link
            href={area.href}
            tabIndex={flipped ? 0 : -1}
            className="group/cta flex items-center justify-between rounded-2xl border border-primary-400/35 bg-primary-500/12 px-5 py-4 font-heading text-sm font-semibold text-white transition duration-300 hover:border-primary-400/70 hover:bg-primary-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            View Projects
            <ArrowUpRight size={17} className="transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function WhatWeBring() {
  return (
    <section id="what-we-bring" className="section-space relative overflow-hidden bg-bg">
      <Container className="relative">
        <Reveal className="border-t border-white/10 pt-5 font-mono text-[.65rem] uppercase tracking-[.24em] text-white/40">
          <span>CORE CAPABILITIES</span>
        </Reveal>

        <div className="mt-8 grid gap-5 md:grid-cols-[1fr_minmax(15rem,24rem)] md:items-end">
          <Reveal transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}>
            <h2 className="font-heading text-[clamp(2.4rem,5.5vw,4.5rem)] font-semibold leading-[0.96] tracking-[-0.05em]">
              What We Bring{" "}
              <span className="bg-gradient-to-r from-primary-400 to-secondary-500 bg-clip-text text-transparent">
                Together
              </span>
            </h2>
          </Reveal>
          <Reveal transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.14 }}>
            <p className="text-pretty text-sm leading-7 text-muted">
              Connecting e-commerce craft, engineering discipline, and performance marketing to fuel end-to-end brand growth.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {areas.map((area, index) => (
            <Reveal
              key={area.index}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.1 + index * 0.08 }}
            >
              <BringCard area={area} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
