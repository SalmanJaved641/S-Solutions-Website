export interface AssetManifest {
  logoIcon: string | null;
  logoFull: string | null;
  favicon: string | null;
  marqueeLogos: Record<string, string | null>;
  projectImages: Record<string, string | null>;
  serviceImages: Record<string, string | null>;
}

// Replace a null with a public file path when the owner supplies that asset.
export const assets: AssetManifest = {
  logoIcon: "/images/logo/SS Logo.png",
  logoFull: "/images/logo/SS Logo.png",
  favicon: "/images/logo/S Solution Logo rounded.png",
  marqueeLogos: {
    Novarox: "/images/brands/1 Novarox.png",
    Meta: "/images/brands/2 Meta.jpg",
    "Developers Hub Corporation": "/images/brands/3 Developers Hub Corporation.jpg",
    eBay: "/images/brands/4 Ebay.png",
    "Santé et Beaute": "/images/brands/5 Sante et Beaute.png",
    Adobe: "/images/brands/6 Adobe.png",
    "N Grow": "/images/brands/7 N Grow.png",
    "Doctor Viga": "/images/brands/8 Docter Viga.png",
  },
  projectImages: {
    novarox: "/images/work/1 Novarox.png",
    "sante-et-beaute": "/images/work/2 Santé et Beaute.png",
    "red-comb-alarm": "/images/work/3 Red Comb Alarm.png",
    "drop-shelf": "/images/work/4 Drop Shelf.png",
    "performance-dashboard": "/images/work/5 Performance Dashboard.png",
    "ghar-per": "/images/work/6 Ghar Per.JPG",
    yetp: "/images/work/7 YETP.JPG",
    "lazy-mall": "/images/work/8 Lazy Mall.png",
    nimbus: "/images/work/9 NIMBUS.JPG",
  },
  serviceImages: {
    web: "/images/services/Web Dev.png",
    shopify: "/images/services/Shopify E-commerce.png",
    apps: "/images/services/App Dev.png",
    marketing: "/images/services/Performance Marketing.png",
  },
};
