// Public address of the site, without a trailing slash. Used for absolute links in previews and the sitemap.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://merciaonline.com"
).replace(/\/+$/, "");

// Search engines stay out until this is "true" (Vercel env var, then redeploy)
export const INDEXING_ALLOWED = process.env.ALLOW_INDEXING === "true";

// Business WhatsApp, digits only with the country code. 591XXXXXXXX. Without it the button is hidden.
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
