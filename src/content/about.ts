export interface AboutStat { value: number; suffix?: string; label: string }
export interface AboutContent {
  eyebrow: string;
  title: string;
  titleAccent: string;
  intro: string;
  stats: AboutStat[];
}

export const aboutContent: AboutContent = {
  eyebrow: "About",
  title: "A studio that ships",
  titleAccent: "like it owns the outcome.",
  intro: "S Solutions is a digital studio in Lahore, Pakistan — a small senior team that designs, builds and grows web products, Shopify stores and mobile apps for founders who measure success in revenue, not screenshots.",
  stats: [
    { value: 120, suffix: "+", label: "Projects shipped" },
    { value: 8, suffix: " yrs", label: "In the craft" },
    { value: 14, label: "Countries served" },
    { value: 98, suffix: "%", label: "Clients who return" },
  ],
};
