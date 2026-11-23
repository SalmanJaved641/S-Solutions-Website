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
  projectImages: {},
  serviceImages: {
    web: "/images/services/Web Dev.png",
    shopify: "/images/services/Shopify E-commerce.png",
    apps: "/images/services/App Dev.png",
    marketing: "/images/services/Performance Marketing.png",
  },
};
