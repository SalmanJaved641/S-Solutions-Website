import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { siteConfig, whatsappUrl } from "@/config/site";
import { footerNav } from "@/config/nav";
import { footerContent } from "@/content/footer";
import { Container } from "@/components/ui/Container";
import { BrandMark } from "./BrandMark";
import { FooterSocial } from "./FooterSocial";
import { FooterAccordion } from "./FooterAccordion";
import { getSiteSettings } from "@/lib/site-store";

export async function Footer() {
  const year = new Date().getFullYear();
  // Read saved social links so Admin edits apply to the live footer.
  let socialLinks = siteConfig.social;
  try {
    const { settings } = await getSiteSettings();
    socialLinks = settings.socialLinks;
  } catch {
    /* keep configured defaults */
  }
  return (
    <footer className="border-t border-white/8 bg-bg py-16 sm:py-20">
      <Container>
        <div className="md:hidden">
          <BrandMark full />
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted">{footerContent.tagline}</p>
          <FooterSocial links={socialLinks} className="mt-6" />
          <div className="mt-8">
            <FooterAccordion />
          </div>
        </div>
        <div className="hidden gap-12 md:grid md:grid-cols-2 lg:grid-cols-[1.25fr_.75fr_1fr]">
          <div>
            <BrandMark full />
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted">{footerContent.tagline}</p>
            <p className="mt-7 font-mono text-[0.68rem] uppercase tracking-[.18em] text-white/45">
              {footerContent.socialLabel}
            </p>
            <FooterSocial links={socialLinks} className="mt-3" />
          </div>
          <div>
            <h2 className="font-heading text-base font-semibold">{footerContent.companyLabel}</h2>
            <nav aria-label="Footer navigation" className="mt-5 grid gap-3">
              {footerNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="w-fit text-sm text-muted transition hover:text-primary-400"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <h2 className="font-heading text-base font-semibold">{footerContent.contactLabel}</h2>
            <div className="mt-5 grid gap-4 text-sm text-muted">
              <a
                href={`mailto:${siteConfig.email}`}
                className="flex items-start gap-3 transition hover:text-white"
              >
                <Mail className="mt-0.5 size-4 text-primary-400" />
                {siteConfig.email}
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 transition hover:text-white"
              >
                <MessageCircle className="mt-0.5 size-4 text-primary-400" />
                {siteConfig.phoneInternationalDisplay}
              </a>
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 text-primary-400" />
                {siteConfig.location}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-0 flex flex-col items-center justify-center gap-2 border-t border-white/8 pt-6 text-center text-xs text-white/45 md:mt-14 md:pt-7">
          <p>© {year} | {footerContent.copyrightLabel}</p>
          <p>
            {footerContent.poweredByLabel}{" "}
            <a
              href={siteConfig.portfolioUrl || "#"}
              target={siteConfig.portfolioUrl ? "_blank" : undefined}
              rel={siteConfig.portfolioUrl ? "noopener noreferrer" : undefined}
              className="font-semibold text-primary-400 hover:underline"
            >
              Me4Tech
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
