import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono, Space_Grotesk, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import {
  canonicalSiteUrl,
  organizationLogoUrl,
  siteConfig,
} from "@/config/site";

const bodyFont = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const headingFont = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading", display: "swap" });
const monoFont = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const serifFont = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-serif", display: "swap" });

const homeTitle = siteConfig.seo.homeTitle;
const homeDescription = siteConfig.seo.homeDescription;

export const metadata: Metadata = {
  metadataBase: new URL(canonicalSiteUrl),
  applicationName: siteConfig.name,
  title: { default: homeTitle, template: "%s | Me4Tech" },
  description: homeDescription,
  keywords: [
    "Me4Tech",
    "web development Lahore",
    "Shopify development Pakistan",
    "app development agency",
    "performance marketing",
    "digital agency Lahore",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.name,
    title: homeTitle,
    description: homeDescription,
  },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#00050f", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const social = Object.values(siteConfig.social).filter((url) => url.trim().length > 0);

  const organization = {
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${canonicalSiteUrl}/#organization`,
    name: siteConfig.name,
    url: canonicalSiteUrl,
    logo: {
      "@type": "ImageObject",
      "@id": `${canonicalSiteUrl}/#organization-logo`,
      url: organizationLogoUrl,
      caption: `${siteConfig.name} logo`,
    },
    image: { "@id": `${canonicalSiteUrl}/#organization-logo` },
    email: siteConfig.email,
    telephone: `+${siteConfig.whatsappDigits}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lahore",
      addressCountry: "PK",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: siteConfig.email,
      telephone: `+${siteConfig.whatsappDigits}`,
      availableLanguage: ["English", "Urdu"],
    },
    ...(social.length ? { sameAs: social } : {}),
  };

  const website = {
    "@type": "WebSite",
    "@id": `${canonicalSiteUrl}/#website`,
    url: canonicalSiteUrl,
    name: siteConfig.name,
    inLanguage: "en",
    publisher: { "@id": `${canonicalSiteUrl}/#organization` },
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [organization, website],
  };

  return <html lang="en" data-scroll-behavior="smooth" className={`${bodyFont.variable} ${headingFont.variable} ${monoFont.variable} ${serifFont.variable}`} suppressHydrationWarning><body suppressHydrationWarning><a href="#main-content" className="skip-link">Skip to content</a><AnalyticsTracker /><Script id="gtm-dataLayer" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());`}</Script><Script id="gtm-loader" src="https://www.googletagmanager.com/gtm.js?id=GTM-KVDG475G" strategy="afterInteractive" /><Header /><CustomCursor /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />{children}<Footer /></body></html>;
}
