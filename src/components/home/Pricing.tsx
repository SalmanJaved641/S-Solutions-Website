import { ArrowUpRight, Check } from "lucide-react";
import { pricingContent } from "@/content/pricing";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";

export function Pricing() {
  return <section id="pricing" className="section-space bg-bg"><Container>
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="font-mono text-[.65rem] uppercase tracking-[.24em] text-white/40">{pricingContent.eyebrow}</p>
      <h2 className="mt-4 font-heading text-[clamp(2.7rem,6vw,5rem)] font-semibold leading-none tracking-[-.055em]">{pricingContent.heading}</h2>
      <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">{pricingContent.subtext}</p>
    </Reveal>
    <div className="mt-8 grid min-w-0 grid-cols-3 items-stretch gap-1.5 sm:mt-10 sm:gap-3 md:mt-14 md:gap-5">
      {pricingContent.plans.map((plan, index) => <Reveal key={plan.id} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.08 }} className={cn("relative flex min-w-0 flex-col break-words rounded-xl border p-2.5 sm:rounded-2xl sm:p-4 md:rounded-[2rem] md:p-7 lg:p-8", plan.featured ? "pricing-card-featured border-primary-400/40 bg-gradient-to-b from-primary-500/12 to-white/[.02] shadow-[0_24px_70px_rgba(31,111,219,.18)]" : "border-white/10 bg-white/[.03]")}>
        {plan.featured && <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary-500 px-1.5 py-0.5 font-mono text-[.42rem] uppercase tracking-[.08em] text-white sm:-top-3 sm:px-3 sm:py-1 sm:text-[.55rem] sm:tracking-[.16em]">Most popular</span>}
        <h3 className="font-heading text-[.62rem] font-semibold leading-tight sm:text-sm md:text-lg">{plan.name}</h3>
        <p className="mt-1.5 flex flex-col items-start sm:mt-4 sm:flex-row sm:items-end sm:gap-2"><span className="font-heading text-base font-semibold tracking-[-.04em] sm:text-3xl md:text-5xl">{plan.price}</span>{plan.period && <span className="text-[.5rem] leading-tight text-white/45 sm:pb-1 sm:text-[.65rem] md:pb-1.5 md:text-xs">{plan.period}</span>}</p>
        <p className="mt-1.5 text-[.5rem] leading-[1.5] text-muted sm:mt-3 sm:text-xs sm:leading-6">{plan.tagline}</p>
        <ul className="mt-2.5 flex flex-1 flex-col gap-1.5 border-t border-white/10 pt-2.5 sm:mt-6 sm:gap-3 sm:pt-6">
          {plan.features.map((feature) => <li key={feature} className="flex gap-1 text-[.5rem] leading-[1.5] text-white/75 sm:gap-3 sm:text-sm sm:leading-6"><Check size={15} className="mt-px size-2 shrink-0 text-primary-400 sm:mt-1 sm:size-[15px]" />{feature}</li>)}
        </ul>
        <Button href="/contact" variant={plan.featured ? "primary" : "glass"} icon={<ArrowUpRight size={16} className="size-2.5 shrink-0 sm:size-4" />} className="mt-2.5 min-h-0 w-full gap-1 rounded-full px-1.5 py-1.5 text-center text-[.5rem] leading-tight sm:mt-8 sm:min-h-11 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm">{plan.cta}</Button>
      </Reveal>)}
    </div>
  </Container></section>;
}
