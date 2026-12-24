"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/content/services";
import { assets } from "@/config/assets";
import { Container } from "@/components/ui/Container";
import { Tag } from "@/components/ui/Tag";

const cardVariants = {
  hidden: { opacity: 0, y: 60 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function ServicesPage() {
  return (
    <main id="main-content" className="bg-bg pt-36 pb-24">
      <Container>
        <Tag>SERVICES</Tag>
        <h1 className="mt-7 font-heading text-[clamp(3.4rem,8vw,7rem)] font-semibold leading-[.9] tracking-[-.065em]">
          Our Services
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-muted">
          We help businesses grow through expert web development, Shopify
          e-commerce, mobile apps, and performance marketing.
        </p>

        <div className="mt-16 grid gap-8 md:grid-cols-2">
          {services.map((service, i) => {
            const img = assets.serviceImages[service.id];
            return (
              <motion.div
                key={service.id}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={cardVariants}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[.03] transition-colors duration-300 hover:border-primary-400/40 hover:bg-white/[.06] scroll-mt-36"
                id={`service-${service.id}`}
              >
                {/* Image */}
                <div className="relative h-56 overflow-hidden sm:h-64 lg:h-72">
                  {img ? (
                    <Image
                      src={img}
                      alt={service.title}
                      fill
                      sizes="(min-width:768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-primary-500/10 text-white/40">
                      No image
                    </div>
                  )}
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
                </div>

                {/* Content */}
                <div className="relative p-6 sm:p-8">
                  <h2 className="font-heading text-xl font-semibold sm:text-2xl">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-muted">
                    {service.description}
                  </p>

                  {/* Offers / tags */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {service.offers.map((offer) => (
                      <span
                        key={offer}
                        className="rounded-full border border-white/10 bg-white/[.03] px-3 py-1 font-mono text-[.62rem] uppercase tracking-[.1em] text-white/60"
                      >
                        {offer}
                      </span>
                    ))}
                  </div>

                  {/* CTA */}
                  <Link
                    href={`/projects?category=${service.id === "web" ? "websites" : service.id}`}
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary-400/40 bg-primary-500/15 px-5 py-2.5 text-sm font-semibold text-white transition duration-300 hover:border-primary-400/70 hover:bg-primary-500/30"
                  >
                    View Projects
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
