/** Branded 1200×630 share card for pages without a page-specific photo (leaf routes only, never __root). */
export const SHARE_IMAGE_URL = "https://estplastdemo.lovable.app/og-estplast-ladu.jpg";

export const BRAND_SHARE_META = [
  { property: "og:image", content: SHARE_IMAGE_URL },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { name: "twitter:image", content: SHARE_IMAGE_URL },
];
