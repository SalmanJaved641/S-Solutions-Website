"use client";
import { Fragment, useRef, type CSSProperties } from "react";
import { Globe, Megaphone, ShoppingBag, Smartphone, type LucideIcon } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle, type MotionValue } from "motion/react";
import Image from "next/image";
import { stackedServices } from "@/content/services";
import { assets } from "@/config/assets";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceVisual } from "./ServiceVisual";

const order = ["shopify", "web", "apps", "marketing"];
const shades = ["#09224a", "#0b2c5d", "#0d356f", "#104080"];
const icons: Record<string, LucideIcon> = { shopify: ShoppingBag, web: Globe, apps: Smartphone, marketing: Megaphone };

function StackCard({
  service,
  index,
  total,
  depth,
  reduced,
}: {
  service: (typeof stackedServices)[number];
  index: number;
  total: number;
  depth: MotionValue<number> | null;
  reduced: boolean | null;
}) {
  const Icon = icons[service.id] ?? Globe;
  const fallbackScale = useTransform(() => 1);
  const fallbackDim = useTransform(() => 0);
  const activeDepth = depth ?? fallbackDim;
  const computedScale = useTransform(activeDepth, [0, 1, 2, 3], [1, 0.96, 0.92, 0.88]);
  const computedDim = useTransform(activeDepth, [0, 1, 2, 3], [0, 0.24, 0.46, 0.66]);
  const scaleX = !reduced && depth ? computedScale : fallbackScale;
  const dimOpacity = !reduced && depth ? computedDim : fallbackDim;

  const tail = total - 1 - index;
  const slotStyle = {
    "--stack-index": String(index),
    "--stack-tail": String(tail),
    "--stack-z": String(index + 1),
  } as CSSProperties;

  const cardStyle = {
    background: shades[index],
    transformOrigin: "top center",
    scaleX,
  } as MotionStyle;

  const imageSrc = assets.serviceImages[service.id];

  return (
    <div className="service-stack-slot pointer-events-none sticky" style={slotStyle}>
      <motion.article
        className="service-stack-card pointer-events-auto relative flex flex-col justify-center overflow-hidden rounded-[1.75rem] border border-white/15 p-5 pt-7 shadow-[0_-20px_60px_rgba(0,0,0,.35)] sm:rounded-[2rem] sm:p-7 sm:pt-8 lg:min-h-[25rem] lg:p-9"
        style={cardStyle}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-[#00050f]"
          style={{ opacity: dimOpacity }}
        />
        <div className="relative z-10 grid items-center gap-5 sm:gap-6 lg:grid-cols-[4fr_6fr] lg:gap-8">
          <div>
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-secondary-400 sm:size-11 lg:size-12">
                <Icon className="size-[18px] sm:size-5 lg:size-6" />
              </span>
              <h3 className="font-heading text-2xl font-semibold leading-[1.08] tracking-[-.04em] sm:text-3xl lg:text-[clamp(1.85rem,2.6vw,2.65rem)] lg:leading-[1.04]">
                {service.title}
              </h3>
            </div>
            <p className="mt-2.5 text-[.82rem] leading-6 text-white/75 sm:mt-4 sm:text-sm sm:leading-7 lg:mt-5">
              {service.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2 lg:mt-6">
              {service.offers.map((offer) => (
                <span
                  key={offer}
                  className="rounded-full border border-white/15 bg-black/15 px-2.5 py-1 font-mono text-[.52rem] uppercase tracking-[.11em] text-white/70 sm:px-3 sm:py-1.5 lg:text-[.58rem]"
                >
                  {offer}
                </span>
              ))}
            </div>
          </div>
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={`${service.title} service`}
              width={1832}
              height={859}
              sizes="(min-width: 1024px) 660px, 100vw"
              className="aspect-[1832/859] w-full rounded-2xl object-cover"
            />
          ) : (
            <ServiceVisual
              id={service.id as "web" | "shopify" | "marketing" | "apps"}
              className="aspect-[1832/859] min-h-0 w-full"
            />
          )}
        </div>
      </motion.article>
      {tail > 0 && <div className="service-stack-tail pointer-events-none" aria-hidden="true" />}
    </div>
  );
}

export function ServicesStack() {
  const reduced = useReducedMotion();
  const m1 = useRef<HTMLDivElement>(null);
  const m2 = useRef<HTMLDivElement>(null);
  const m3 = useRef<HTMLDivElement>(null);

  const { scrollYProgress: p1 } = useScroll({ target: m1, offset: ["start 72%", "start 94px"] });
  const { scrollYProgress: p2 } = useScroll({ target: m2, offset: ["start 72%", "start 113px"] });
  const { scrollYProgress: p3 } = useScroll({ target: m3, offset: ["start 72%", "start 131px"] });

  const d0 = useTransform([p1, p2, p3], ([a, b, c]: number[]) => a + b + c);
  const d1 = useTransform([p2, p3], ([b, c]: number[]) => b + c);
  const depths = [d0, d1, p3, null] as const;
  const markers = [null, m1, m2, m3] as const;

  const cards = order.map((id) => stackedServices.find((item) => item.id === id)!);

  return (
    <section id="services-detail" className="section-space bg-bg">
      <Container>
        <SectionHeading eyebrow="CAPABILITIES" title="Services built to stack up" />
        <div className="mt-12 flex flex-col pb-6 sm:mt-14">
          {cards.map((service, index) => {
            const markerRef = markers[index];
            const tail = cards.length - 1 - index;
            return (
              <Fragment key={service.id}>
                {markerRef && <div ref={markerRef} className="pointer-events-none h-0 w-full" aria-hidden="true" />}
                <StackCard service={service} index={index} total={cards.length} depth={depths[index]} reduced={reduced} />
                {tail > 0 && (
                  <div
                    className="service-stack-gap pointer-events-none h-5 sm:h-6"
                    style={{ "--stack-tail": String(tail) } as CSSProperties}
                    aria-hidden="true"
                  />
                )}
              </Fragment>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
