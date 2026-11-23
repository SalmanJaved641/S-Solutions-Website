import Image from "next/image";
import type { MarqueeItem } from "@/content/marquees";
import { cn } from "@/lib/cn";
import { BrandName } from "./BrandName";

function Mark({ item }: { item: MarqueeItem }) {
  return (
    <span
      className="brand-item flex shrink-0 items-center gap-3 rounded-2xl border border-white/8 bg-white/[.02] py-2.5 pl-3 pr-5 transition-colors duration-300 hover:border-primary-400/30 hover:bg-white/[.05]"
      title={item.name}
    >
      {item.logoSrc ? (
        <Image src={item.logoSrc} alt="" width={120} height={120} className="h-10 w-auto max-w-[7rem] shrink-0 rounded-xl object-contain" />
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary-400/25 bg-primary-500/10 font-heading text-sm font-bold text-primary-400" aria-hidden="true">{item.name.slice(0, 2).toUpperCase()}</span>
      )}
      <BrandName name={item.name} />
    </span>
  );
}

export function Marquee({ items, duration = 34, className }: { items: MarqueeItem[]; duration?: number; className?: string }) {
  const repeated = [...items, ...items];
  return (
    <div className={cn("marquee-mask overflow-hidden", className)}>
      <div className="marquee-track flex w-max gap-3" style={{ animationDuration: `${duration}s` }}>
        <div className="flex gap-3">{repeated.map((item, index) => <Mark key={`a-${item.name}-${index}`} item={item} />)}</div>
        <div className="flex gap-3" aria-hidden="true">{repeated.map((item, index) => <Mark key={`b-${item.name}-${index}`} item={item} />)}</div>
      </div>
    </div>
  );
}
