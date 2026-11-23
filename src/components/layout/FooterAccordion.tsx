"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Minus, Plus } from "lucide-react";
import { siteConfig, whatsappUrl } from "@/config/site";
import { footerNav } from "@/config/nav";
import { cn } from "@/lib/cn";
import { FooterSocial } from "./FooterSocial";

type PanelId = "social" | "links" | "contact";

const panels: { id: PanelId; title: string }[] = [
  { id: "social", title: "Social" },
  { id: "links", title: "Links" },
  { id: "contact", title: "Contact Us" },
];

export function FooterAccordion() {
  const [active, setActive] = useState<PanelId | null>(null);
  const uid = useId();

  return (
    <div className="border-t border-white/10">
      {panels.map(({ id, title }) => {
        const open = active === id;
        const triggerId = `${uid}-${id}-trigger`;
        const panelId = `${uid}-${id}-panel`;
        return (
          <div key={id} className="border-b border-white/10">
            <h2>
              <button
                type="button"
                id={triggerId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setActive(open ? null : id)}
                className="flex w-full items-center justify-between gap-4 rounded-lg py-4 text-left font-heading text-sm font-semibold text-white transition-colors duration-300 hover:text-primary-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:text-secondary-400"
              >
                {title}
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border transition duration-300",
                    open
                      ? "border-primary-400/40 bg-primary-500/15 text-primary-400"
                      : "border-white/12 bg-white/5 text-white/60",
                  )}
                >
                  {open ? <Minus size={14} /> : <Plus size={14} />}
                </span>
              </button>
            </h2>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={cn("footer-accordion-content", open && "is-open")}
            >
              <div>
                <div className="pb-5">
                  {id === "social" && <FooterSocial />}
                  {id === "links" && (
                    <nav aria-label="Footer navigation" className="grid gap-3">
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
                  )}
                  {id === "contact" && (
                    <div className="grid gap-4 text-sm text-muted">
                      <a
                        href={`mailto:${siteConfig.email}`}
                        className="flex items-start gap-3 transition hover:text-white"
                      >
                        <Mail className="mt-0.5 size-4 shrink-0 text-primary-400" />
                        <span className="break-all">{siteConfig.email}</span>
                      </a>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-3 transition hover:text-white"
                      >
                        <MessageCircle className="mt-0.5 size-4 shrink-0 text-primary-400" />
                        {siteConfig.phoneInternationalDisplay}
                      </a>
                      <p className="flex items-start gap-3">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary-400" />
                        {siteConfig.location}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
