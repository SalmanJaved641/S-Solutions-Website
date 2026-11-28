export type ProjectCategory = "shopify" | "websites" | "apps" | "marketing";

export const projectCategoryLabels: Record<ProjectCategory, string> = {
  shopify: "Shopify & E-Commerce",
  websites: "Web Development",
  apps: "App Development",
  marketing: "Performance Marketing",
};

export interface Project { id: string; name: string; category: string; categorySlug: ProjectCategory; description: string; tags: string[] }
export const projects: Project[] = [
  {
    id: "novarox",
    name: "Novarox",
    category: "Web & Growth Agency",
    categorySlug: "websites",
    description: "A high-converting digital growth website crafted to turn ad traffic into qualified leads across Meta, Google, and LinkedIn.",
    tags: ["Web Design", "Lead Gen", "Growth"],
  },
  {
    id: "sante-et-beaute",
    name: "Santé et Beaute",
    category: "Shopify Store",
    categorySlug: "shopify",
    description: "A luxury skincare and beauty storefront featuring editorial merchandising, offer banners, and a frictionless checkout.",
    tags: ["Shopify", "Skincare", "UX/UI"],
  },
  {
    id: "red-comb-alarm",
    name: "Red Comb Alarm",
    category: "Mobile App",
    categorySlug: "apps",
    description: "A habit-driven smart alarm app where users complete morning photo, movement, or math tasks to stop the alarm.",
    tags: ["iOS & Android", "App UI/UX", "Productivity"],
  },
  {
    id: "drop-shelf",
    name: "Drop Shelf",
    category: "Shopify E-Commerce",
    categorySlug: "shopify",
    description: "A clean lifestyle and electronics store built for effortless product discovery, trust cues, and higher order values.",
    tags: ["Shopify", "E-Commerce", "CRO"],
  },
  {
    id: "performance-dashboard",
    name: "Performance Dashboard",
    category: "Meta Ads & ROAS",
    categorySlug: "marketing",
    description: "Multi-campaign Meta Ads management delivering 755+ website purchases at optimized acquisition cost across UAE & GCC.",
    tags: ["Meta Ads", "ROAS", "Analytics"],
  },
  {
    id: "ghar-per",
    name: "Ghar Per",
    category: "Booking Platform",
    categorySlug: "websites",
    description: "An on-demand home beauty services and product marketplace with streamlined appointment booking and user onboarding.",
    tags: ["Web App", "Booking", "Marketplace"],
  },
  {
    id: "yetp",
    name: "YETP",
    category: "Education Portal",
    categorySlug: "websites",
    description: "Youth Empowerment Training Program portal with scholarship registration, course listings, LMS portal, and fee verification.",
    tags: ["Web Portal", "LMS", "Education"],
  },
  {
    id: "lazy-mall",
    name: "Lazy Mall",
    category: "Shopify Store",
    categorySlug: "shopify",
    description: "A bold multi-category lifestyle and fashion storefront tailored for promotional flash deals and fast mobile shopping.",
    tags: ["Shopify", "Fashion", "Storefront"],
  },
  {
    id: "nimbus",
    name: "NIMBUS",
    category: "Corporate Website",
    categorySlug: "websites",
    description: "A modern corporate web presence for Nimbus Chemtech showcasing pharmaceutical solutions built on quality and trust.",
    tags: ["Corporate Web", "Brand", "UI Design"],
  },
];
