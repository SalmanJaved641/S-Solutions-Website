export interface SocialLinks {
  facebook: string;
  instagram: string;
  tiktok: string;
  linkedin: string;
}

export const siteConfig = {
  name: "Me4Tech",
  email: "me4techinc@gmail.com",
  phoneDisplay: "0328-8131351",
  phoneInternationalDisplay: "+92 (328) 8131351",
  whatsappDigits: "923288131351",
  location: "Lahore, Pakistan",
  social: {
    facebook: "https://www.facebook.com/share/14umor9UV8L/",
    instagram: "https://www.instagram.com/_s_solutions",
    tiktok: "https://www.tiktok.com/@_s_solutions",
    linkedin: "https://www.linkedin.com/company/s-solutions-agency/home/",
  } satisfies SocialLinks,
  portfolioUrl: "",
  bookingUrl: "",
  // Source-control identifiers (non-secret) used by the deployment monitoring API.
  repo: {
    owner: "SalmanJaved641",
    name: "S-Solutions-Website",
    branch: "main",
  },
  // Production origin used for canonical URLs, sitemap, robots.txt and JSON-LD.
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://me4tech.com",
  // White-background logo used only for Google/Organization structured data.
  organizationLogoPath: "/images/logo/Me4Tech profile logo.png",
  seo: {
    homeTitle: "Me4Tech | Shopify, Web & App Development & Digital Marketing Agency",
    homeDescription:
      "Me4Tech is a digital agency in Lahore, Pakistan, specializing in web & app development, Shopify e-commerce and performance marketing to help businesses grow.",
  },
} as const;

export const canonicalSiteUrl = siteConfig.siteUrl.replace(/\/+$/, "");

// Absolute production URL of the Organization/ProfessionalService schema logo.
export const organizationLogoUrl = new URL(
  encodeURI(siteConfig.organizationLogoPath),
  canonicalSiteUrl
).toString();

export const whatsappUrl = `https://wa.me/${siteConfig.whatsappDigits}`;
