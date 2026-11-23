import { Globe, Megaphone, ShoppingBag, Smartphone, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";
import { stackedServices } from "@/content/services";
import { assets } from "@/config/assets";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceVisual } from "./ServiceVisual";

const order = ["shopify", "web", "apps", "marketing"];
const shades = ["#09224a", "#0b2c5d", "#0d356f", "#104080"];
const icons: Record<string, LucideIcon> = { shopify: ShoppingBag, web: Globe, apps: Smartphone, marketing: Megaphone };

export function ServicesStack() {
  const cards = order.map((id) => stackedServices.find((item) => item.id === id)!);
  return <section id="services-detail" className="section-space bg-bg"><Container><SectionHeading eyebrow="CAPABILITIES" title="Services built to stack up" /><div className="mt-16 pb-10">{cards.map((service, index) => {
    const Icon = icons[service.id] ?? Globe;
    const style = {
      "--stack-top": `${index}rem`,
      "--stack-top-lg": `calc(5.5rem + ${index * 3.4}rem)`,
      "--stack-z": String(index + 1),
      background: shades[index],
      marginBottom: "22vh",
    } as CSSProperties;
    return <article key={service.id} className="service-stack-card sticky flex min-h-[27rem] flex-col justify-center rounded-[2rem] border border-white/15 px-4 pt-[5.5rem] pb-4 shadow-[0_-20px_60px_rgba(0,0,0,.25)] sm:min-h-[30rem] sm:px-7 sm:pt-[6rem] sm:pb-7 lg:min-h-[35rem] lg:p-12" style={style}>
      <div className="grid items-center gap-4 sm:gap-6 lg:grid-cols-[1fr_.9fr] lg:gap-9">
        <div>
          <div className="flex items-center gap-3 sm:gap-4 lg:gap-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-secondary-400 sm:size-11 lg:size-14"><Icon className="size-[18px] sm:size-5 lg:size-7" /></span>
            <h3 className="font-heading text-2xl font-semibold leading-[1.05] tracking-[-.045em] sm:text-4xl lg:text-[clamp(2.5rem,5vw,5rem)] lg:leading-[.95] lg:tracking-[-.055em]">{service.title}</h3>
          </div>
          <p className="mt-2 text-[.78rem] leading-6 text-white/70 sm:mt-4 sm:text-sm sm:leading-7 lg:mt-6 lg:max-w-xl lg:text-base">{service.description}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5 sm:gap-2 lg:mt-7">{service.offers.map((offer) => <span key={offer} className="rounded-full border border-white/15 bg-black/10 px-2 py-1 font-mono text-[.5rem] uppercase tracking-[.11em] text-white/65 sm:px-2.5 sm:py-1.5 lg:px-3 lg:py-2 lg:text-[.55rem]">{offer}</span>)}</div>
        </div>
        {assets.serviceImages[service.id] ? <div className="flex h-[8.5rem] items-center justify-center overflow-hidden rounded-2xl border border-white/12 bg-black/25 p-2 sm:h-44 sm:p-4 lg:h-auto lg:min-h-72"><Image src={assets.serviceImages[service.id]!} alt={`${service.title} service`} width={1832} height={858} className="h-full w-auto max-w-full rounded-xl object-contain lg:h-auto lg:w-full" /></div> : <ServiceVisual id={service.id as "web" | "shopify" | "marketing" | "apps"} className="h-[8.5rem] min-h-0 sm:h-44 lg:h-auto lg:min-h-72" />}
      </div>
    </article>;
  })}</div></Container></section>;
}
