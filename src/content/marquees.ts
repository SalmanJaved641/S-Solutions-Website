import { assets } from "@/config/assets";

export interface MarqueeItem { name: string; logoSrc?: string }

const brandNames = [
  "Novarox",
  "Meta",
  "Developers Hub Corporation",
  "eBay",
  "Santé et Beaute",
  "Adobe",
  "N Grow",
  "Doctor Viga",
];

export const brandsMarquee: MarqueeItem[] = brandNames.map((name) => ({ name, logoSrc: assets.marqueeLogos[name] ?? undefined }));
