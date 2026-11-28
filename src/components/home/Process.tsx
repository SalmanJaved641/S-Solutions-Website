"use client";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { processSteps } from "@/content/process";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";

// Markers ride a true upper circular arc: the active step sits at 90deg and its
// neighbours sit 45deg apart, tilting along the tangent as you scroll.
const ANGLE_STEP = 45;

export function Process() {
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (value) => setActive(Math.min(processSteps.length - 1, Math.floor(value * processSteps.length))));

  if (reduced) return <section id="process" className="section-space"><Container><Tag>PROCESS</Tag><h2 className="mt-6 font-heading text-[clamp(2.2rem,5vw,4rem)] font-semibold tracking-[-.05em]">A collaborative approach</h2><div className="mt-12 grid gap-4">{processSteps.map((step) => <article key={step.number} className="rounded-3xl border border-white/10 bg-white/[.035] p-6"><span className="font-mono text-xs text-secondary-400">{step.number}</span><h3 className="mt-3 font-heading text-2xl font-semibold">{step.title}</h3><p className="mt-3 text-sm leading-7 text-muted">{step.description}</p></article>)}</div></Container></section>;

  const step = processSteps[active];
  return <section id="process" ref={section} className="relative h-[500svh] bg-bg"><div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[5.25rem] pb-4 sm:pt-[6rem] sm:pb-6">
    <Container className="relative z-10 shrink-0 text-center">
      <Tag>PROCESS</Tag>
      <h2 className="mt-2 font-heading text-[clamp(1.75rem,3.5vw,3.1rem)] font-semibold leading-[1.06] tracking-[-.05em]">A collaborative approach</h2>
    </Container>
    <div className="process-stage relative mx-auto mt-2 flex min-h-0 w-full flex-1 flex-col items-center justify-end px-5 sm:px-8">
      <div className="process-wheel pointer-events-none absolute left-1/2 top-11 -translate-x-1/2 sm:top-12" aria-hidden="true">
        <div className="process-wheel-track absolute -inset-[10px] rounded-full sm:-inset-[14px]" />
        <div className="process-wheel-dome absolute inset-[10px] rounded-full sm:inset-[14px]" />
        {processSteps.map((item, index) => {
          const angle = 90 - (index - active) * ANGLE_STEP;
          const onArc = angle >= 0 && angle <= 180;
          const rad = (angle * Math.PI) / 180;
          const isActive = index === active;
          return <motion.div
            key={item.number}
            initial={false}
            animate={{ left: `${50 + 50 * Math.cos(rad)}%`, top: `${50 - 50 * Math.sin(rad)}%`, scale: isActive ? 1 : .76, rotate: 90 - angle, opacity: onArc ? (isActive ? 1 : .65) : 0 }}
            transition={{ type: "spring", stiffness: 150, damping: 24, mass: .9 }}
            className={`process-marker ${isActive ? "is-active" : ""}`}
          >{isActive && <span className="absolute -top-6 font-mono text-[.55rem] font-medium uppercase tracking-[.22em] text-white/55">Step</span>}{item.number}</motion.div>;
        })}
      </div>
      <div className="relative z-10 flex w-full max-w-[16.5rem] flex-1 flex-col items-center justify-end pt-[7.5rem] text-center sm:max-w-xl sm:pt-32">
        <motion.div key={step.number} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }} className="my-auto flex w-full flex-col items-center px-1 sm:px-4">
          <h3 className="font-heading text-[clamp(1.55rem,3.6vw,2.85rem)] font-semibold leading-[1.08] tracking-[-.045em]">{step.title}</h3>
          <p className="mt-2.5 max-w-full text-[.82rem] leading-6 text-muted sm:mt-3 sm:max-w-lg sm:text-[.95rem] sm:leading-7">{step.description}</p>
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-y border-white/10 px-3 py-2 font-mono text-[.54rem] uppercase tracking-[.12em] text-white/60 sm:mt-4 sm:gap-x-2.5 sm:px-4 sm:text-[.58rem] sm:tracking-[.14em]">{step.tags.map((tag, idx) => <span key={tag} className="inline-flex items-center gap-2 sm:gap-2.5">{idx > 0 && <span aria-hidden="true" className="text-white/30">•</span>}{tag}</span>)}</div>
        </motion.div>
        <div className="w-full max-w-[14rem] shrink-0 pt-2 sm:max-w-xs">
          <div className="flex justify-between font-mono text-[.55rem] tracking-[.15em] text-white/45 sm:text-[.58rem]"><span>{step.number} / 05</span><span>SCROLL TO EXPLORE</span></div>
          <div className="mt-1.5 h-px overflow-hidden bg-white/10"><motion.div className="h-full bg-gradient-to-r from-primary-500 to-secondary-500" style={{ scaleX: scrollYProgress, transformOrigin: "left" }} /></div>
        </div>
        <Button href="/contact" variant="secondary" className="mt-4 shrink-0 sm:mt-5" icon={<ArrowUpRight size={16} />}>Start your project</Button>
      </div>
    </div>
  </div></section>;
}
