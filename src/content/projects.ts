export type ProjectCategory = "shopify" | "websites" | "apps" | "marketing";

export const projectCategoryLabels: Record<ProjectCategory, string> = {
  shopify: "Shopify & E-Commerce",
  websites: "Web Development",
  apps: "App Development",
  marketing: "Performance Marketing",
};

export interface Project {
  id: string;
  name: string;
  category: string;
  categorySlug: ProjectCategory;
  description: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  overview: string[];
  highlights: string[];
  benefits: string[];
}

export const projects: Project[] = [
  {
    id: "novarox",
    name: "Novarox",
    category: "Web & Growth Agency",
    categorySlug: "websites",
    description: "A high-converting digital growth website crafted to turn ad traffic into qualified leads across Meta, Google, and LinkedIn.",
    tags: ["Web Design", "Lead Gen", "Growth"],
    seoTitle: "Novarox — Digital Growth Agency Website & Lead Funnel",
    seoDescription: "How S Solutions designed and built the Novarox high-converting agency website optimized for Meta, Google, and LinkedIn lead generation.",
    overview: [
      "Novarox needed a sharp, conversion-first digital presence capable of turning paid social and search traffic into booked discovery calls. We designed a bold dark-mode interface anchored by clear value propositions, high-contrast call-to-action buttons, and social proof that builds immediate trust with founders and marketing leads.",
      "Every section was structured around buyer intent—pairing multi-channel performance proof across Meta Ads, Instagram Growth, Google Ads, and LinkedIn B2B lead generation with fast page loads and frictionless contact pathways on both desktop and mobile devices.",
    ],
    highlights: [
      "Conversion-focused hero architecture with dual primary and secondary CTAs",
      "Floating multi-channel performance proof cards showcasing Meta, Google, and LinkedIn capabilities",
      "Responsive layout engineered for fast load times and clean mobile navigation",
      "Direct WhatsApp and lead-capture integration to reduce drop-off between ad click and inquiry",
    ],
    benefits: [
      "Higher landing page conversion rate from paid campaigns",
      "Clear service positioning for B2B and e-commerce clients",
      "SEO-structured semantic markup and fast Core Web Vitals",
    ],
  },
  {
    id: "sante-et-beaute",
    name: "Santé et Beaute",
    category: "Shopify Store",
    categorySlug: "shopify",
    description: "A luxury skincare and beauty storefront featuring editorial merchandising, offer banners, and a frictionless checkout.",
    tags: ["Shopify", "Skincare", "UX/UI"],
    seoTitle: "Santé et Beaute — Luxury Skincare Shopify Storefront",
    seoDescription: "Custom Shopify e-commerce storefront for Santé et Beaute featuring luxury beauty merchandising, promo bars, and conversion optimization.",
    overview: [
      "Santé et Beaute required an elevated Shopify storefront that matched the premium feel of its skincare, makeup, and fragrance product lines. We crafted an editorial layout with soft lavender tones, clean category navigation, and hero product storytelling designed to inspire confidence from the first scroll.",
      "To maximize first-order conversions and average order value, we integrated urgency-driven announcement bars with promo codes, free-shipping thresholds, trust badges, and streamlined mobile collection browsing.",
    ],
    highlights: [
      "Custom Shopify theme styling tailored to luxury beauty and skincare branding",
      "Top promotional announcement bar with countdown timer and discount code visibility",
      "Structured mega-navigation across Skincare, Makeup, Hair Care, Fragrances, and Deals",
      "Trust-building value strip highlighting natural ingredients, testing, and fast shipping",
    ],
    benefits: [
      "Elevated brand perception and stronger product discovery",
      "Reduced cart abandonment with mobile-first checkout flow",
      "Easy catalog management and scalable promotional campaigns",
    ],
  },
  {
    id: "red-comb-alarm",
    name: "Red Comb Alarm",
    category: "Mobile App",
    categorySlug: "apps",
    description: "A habit-driven smart alarm app where users complete morning photo, movement, or math tasks to stop the alarm.",
    tags: ["iOS & Android", "App UI/UX", "Productivity"],
    seoTitle: "Red Comb Alarm — Smart Habit & Task-Based Alarm Mobile App",
    seoDescription: "Mobile app UI/UX and product architecture for Red Comb Alarm, helping users wake up smarter with photo, walking, and math challenges.",
    overview: [
      "Red Comb Alarm was designed to solve a universal problem: snoozing through important mornings. Instead of a passive dismiss button, the app turns waking up into an interactive routine where users complete real-world actions—such as taking a photo of their toothbrush, walking for two minutes, or solving a quick math challenge.",
      "We focused on crisp, energetic visual hierarchy, intuitive one-handed controls, quick-action cards, and clear task verification screens so users can set alarms and track daily morning streaks effortlessly.",
    ],
    highlights: [
      "End-to-end iOS and Android UI/UX design system with high-contrast red and clean light surfaces",
      "Interactive alarm dismissal missions including camera verification, step counting, and math puzzles",
      "Dashboard quick actions for adding alarms, viewing wake-up statistics, and managing tasks",
      "Motivational micro-copy and progress ring indicators to keep morning habits consistent",
    ],
    benefits: [
      "Higher daily retention through gamified morning accountability",
      "Simple, intuitive onboarding for first-time users",
      "Scalable component library built for cross-platform mobile delivery",
    ],
  },
  {
    id: "drop-shelf",
    name: "Drop Shelf",
    category: "Shopify E-Commerce",
    categorySlug: "shopify",
    description: "A clean lifestyle and electronics store built for effortless product discovery, trust cues, and higher order values.",
    tags: ["Shopify", "E-Commerce", "CRO"],
    seoTitle: "Drop Shelf — Modern Lifestyle & Tech Shopify Store",
    seoDescription: "Conversion-optimized Shopify e-commerce store for Drop Shelf targeting UAE shoppers with clean merchandising and fast delivery cues.",
    overview: [
      "Drop Shelf needed a modern, trustworthy storefront capable of selling diverse everyday lifestyle, home, and consumer electronics products across the UAE. We built a warm, editorial e-commerce experience that presents hero products cleanly while keeping navigation effortless.",
      "Every detail—from free-shipping and cash-on-delivery reassurance in the top bar to clean category filtering across Electronics, Home & Living, Fashion, and Accessories—was engineered to convert cold social ad traffic into confident buyers.",
    ],
    highlights: [
      "Conversion-focused Shopify storefront customized for UAE and GCC online shoppers",
      "Clean multi-category header navigation with search, account, and slide-out cart access",
      "High-impact hero showcase highlighting flagship lifestyle and tech essentials",
      "Prominent trust signals covering nationwide shipping, 24/7 support, and quality assurance",
    ],
    benefits: [
      "Stronger buyer trust for multi-category e-commerce",
      "Faster product discovery across desktop and mobile",
      "Ready-to-scale storefront for Meta and TikTok ad campaigns",
    ],
  },
  {
    id: "performance-dashboard",
    name: "Performance Dashboard",
    category: "Meta Ads & ROAS",
    categorySlug: "marketing",
    description: "Multi-campaign Meta Ads management delivering 755+ website purchases at optimized acquisition cost across UAE & GCC.",
    tags: ["Meta Ads", "ROAS", "Analytics"],
    seoTitle: "Performance Dashboard — Meta Ads Scaling & ROAS Optimization",
    seoDescription: "Data-driven Meta Ads campaign structure and ROAS optimization delivering 755+ purchases across UAE, Dubai, Abu Dhabi, and GCC markets.",
    overview: [
      "Scaling paid acquisition profitably requires disciplined campaign architecture, continuous creative testing, and granular cost-per-purchase tracking. For this regional e-commerce account across the UAE and GCC, we structured segmented Meta Ads campaigns targeting Dubai, Abu Dhabi, and broader regional audiences.",
      "Over a 30-day optimization cycle, our media buying strategy generated 755 tracked website purchases and over Rs. 1,053,000 in purchase value on Rs. 63,318 in ad spend—maintaining strong return on ad spend while keeping cost per purchase tightly controlled.",
    ],
    highlights: [
      "Structured multi-region Meta Ads campaigns segmented by UAE, Dubai, Abu Dhabi, and GCC",
      "Full-funnel pixel tracking, conversion API alignment, and ROAS reporting",
      "755+ website purchases achieved with low average cost per result",
      "Budget pacing and creative rotation to prevent ad fatigue and sustain high ROAS",
    ],
    benefits: [
      "Predictable, profitable customer acquisition at scale",
      "Clear attribution and transparent campaign performance reporting",
      "Lower wasted ad spend through disciplined audience and bid optimization",
    ],
  },
  {
    id: "ghar-per",
    name: "Ghar Per",
    category: "Booking Platform",
    categorySlug: "websites",
    description: "An on-demand home beauty services and product marketplace with streamlined appointment booking and user onboarding.",
    tags: ["Web App", "Booking", "Marketplace"],
    seoTitle: "Ghar Per — At-Home Beauty Services & Booking Platform",
    seoDescription: "Full-featured web platform for Ghar Per combining at-home beauty appointment booking, e-commerce products, and customer accounts.",
    overview: [
      "Ghar Per brings salon-quality beauty services directly to customers' homes across Pakistan. We built a warm, welcoming web platform that makes browsing services, reading customer stories, shopping beauty products, and booking an appointment effortless for busy clients.",
      "With clear Register Now and Book Appointment CTAs right above the fold, integrated live chat support, and separate onboarding flows for customers and service professionals, the platform turns first-time visitors into repeat bookings.",
    ],
    highlights: [
      "Service booking platform paired with an integrated beauty product storefront",
      "Clear dual-action hero featuring instant Registration and Appointment Booking",
      "Live chat and direct phone/email contact points for immediate booking assistance",
      "Mobile-responsive layout designed for quick browsing and smooth checkout",
    ],
    benefits: [
      "Streamlined online appointment scheduling without phone back-and-forth",
      "Combined service bookings and retail product revenue streams",
      "Higher customer confidence through clean visual presentation and instant support",
    ],
  },
  {
    id: "yetp",
    name: "YETP",
    category: "Education Portal",
    categorySlug: "websites",
    description: "Youth Empowerment Training Program portal with scholarship registration, course listings, LMS portal, and fee verification.",
    tags: ["Web Portal", "LMS", "Education"],
    seoTitle: "YETP — Youth Empowerment Training Program Web & LMS Portal",
    seoDescription: "Educational web portal for YETP featuring diploma and freelancing course discovery, scholarship registration, LMS access, and fee verification.",
    overview: [
      "The Youth Empowerment Training Program (YETP) equips students with practical freelancing skills and professional diplomas. We developed a comprehensive institutional web portal that organizes admissions, scholarship programs, course catalogs, and student verification into one cohesive digital hub.",
      "Prospective students can explore diploma offerings, verify fee records online, submit scholarship applications, and access the integrated LMS portal—reducing administrative bottlenecks while making enrollment accessible nationwide.",
    ],
    highlights: [
      "Dedicated educational portal with Scholarship Program, Courses, LMS Portal, and Fee Verification",
      "Prominent Apply Now workflow engineered for high student inquiry conversion",
      "WhatsApp, phone, and social channel integration for fast admissions support",
      "Clean, structured information architecture supporting large multi-program catalogs",
    ],
    benefits: [
      "Faster student onboarding and online application submissions",
      "Self-service fee verification and LMS portal access",
      "Credible institutional presentation that builds trust with students and parents",
    ],
  },
  {
    id: "lazy-mall",
    name: "Lazy Mall",
    category: "Shopify Store",
    categorySlug: "shopify",
    description: "A bold multi-category lifestyle and fashion storefront tailored for promotional flash deals and fast mobile shopping.",
    tags: ["Shopify", "Fashion", "Storefront"],
    seoTitle: "Lazy Mall — Multi-Category Fashion & Lifestyle Shopify Store",
    seoDescription: "High-energy Shopify storefront for Lazy Mall featuring promotional timers, fashion and sports collections, and mobile-first UX.",
    overview: [
      "Lazy Mall was built to deliver a vibrant, deal-driven online shopping experience across fashion, bags, lifestyle, and sports essentials. Using energetic orange accents against crisp neutral product staging, the storefront immediately draws shoppers toward featured collections and active offers.",
      "We paired bold promotional urgency timers and first-order discounts with fast search, structured mega-menus, and mobile-optimized product grids so shoppers can move from discovery to checkout in seconds.",
    ],
    highlights: [
      "Promotional top bar featuring live countdown timer, first-order discount, and UAE free shipping",
      "Structured multi-category navigation across Fashion, Bags & Luggage, Lifestyle, Sports, and Deals",
      "High-contrast Shop Now hero section spotlighting bestselling lifestyle items",
      "Built-in search bar, account portal, and streamlined shopping cart experience",
    ],
    benefits: [
      "Strong impulse conversion during flash sales and seasonal promotions",
      "Unified brand identity across diverse lifestyle product lines",
      "Optimized mobile shopping flow for social media traffic",
    ],
  },
  {
    id: "nimbus",
    name: "NIMBUS",
    category: "Corporate Website",
    categorySlug: "websites",
    description: "A modern corporate web presence for Nimbus Chemtech showcasing pharmaceutical solutions built on quality and trust.",
    tags: ["Corporate Web", "Brand", "UI Design"],
    seoTitle: "NIMBUS — Nimbus Chemtech Corporate Pharmaceutical Website",
    seoDescription: "Clean, authoritative corporate website for Nimbus Chemtech highlighting pharmaceutical expertise, company values, and B2B inquiries.",
    overview: [
      "Nimbus Chemtech required an authoritative, uncluttered corporate website reflecting its commitment to pharmaceutical quality and long-term B2B relationships. We crafted a crisp, spacious interface pairing high-resolution laboratory and formulation visuals with focused corporate messaging.",
      "Simple top-level navigation across Home, About, Services, and Contact Us ensures partners and enterprise buyers can evaluate Nimbus Chemtech's capabilities and reach the team directly with zero friction.",
    ],
    highlights: [
      "Clean, trust-driven corporate design tailored for pharmaceutical and chemical B2B audiences",
      "Focused hero section highlighting brand values with direct Contact Us and About actions",
      "Minimalist navigation bar and clear visual hierarchy for effortless executive browsing",
      "SEO-ready corporate structure highlighting services and partnership reliability",
    ],
    benefits: [
      "Credible digital presence for international and local B2B partners",
      "Direct inquiry paths for procurement and business development leads",
      "Fast, lightweight performance across all desktop and mobile browsers",
    ],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.id === slug);
}
