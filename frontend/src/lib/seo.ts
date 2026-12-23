import { INDEXING_ALLOWED, SITE_URL } from "@/config/site";
import { ONLINE_DISCOUNT_PERCENT } from "@/config/store";
import { Metadata } from "next";
import { imageKitOptimizedUrl } from "@/lib/image-kit-url";
import { routes } from "@/config/routes";
import { BRAND_NAME } from "@/config/brand";

export type SeoProduct = {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  description: string;
  priceCents: number;
  onlineDiscountPercent?: number | null;
  currency: string;
  stock: number;
  rating: string;
  numReviews: number;
  images: { url: string; isPrimary: boolean }[];
};

export const robotsMeta: Metadata["robots"] = INDEXING_ALLOWED
  ? { index: true, follow: true }
  : { index: false, follow: false };

const onlinePriceCents = (listCents: number, override?: number | null) => {
  const percent = override ?? ONLINE_DISCOUNT_PERCENT;
  return Math.round((listCents * (100 - percent)) / 100);
};

const bs = (cents: number) => {
  const amount = (cents / 100).toLocaleString("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `Bs ${amount}`;
};

const truncate = (text: string, max: number) => {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}...`;
};

// JPG on purpose: every chat app reads it, which isn't guaranteed for "auto" formats
const previewImage = (url: string | undefined) => {
  if (!url) return undefined;
  return imageKitOptimizedUrl(url, { w: 1200, h: 630, q: 80, f: "jpg" });
};

const mainImageUrl = (product: SeoProduct) => {
  const main =
    product.images.find((image) => {
      return image.isPrimary;
    }) ?? product.images[0];
  return main?.url;
};

export const productMetadata = (product: SeoProduct): Metadata => {
  const price = onlinePriceCents(
    product.priceCents,
    product.onlineDiscountPercent,
  );
  const lead =
    product.stock > 0
      ? `${bs(price)} pagando en línea`
      : "Agotado por el momento";
  const text = product.description.replace(/\s+/g, " ").trim();
  const description = truncate(text ? `${lead} · ${text}` : "lead", 160);
  const image = previewImage(mainImageUrl(product));
  const path = routes.productDetails(product.slug);

  return {
    title: product.name,
    description: description,
    alternates: { canonical: path },
    robots: robotsMeta,
    openGraph: {
      type: "website",
      siteName: BRAND_NAME,
      locale: "es_BO",
      url: path,
      title: product.name,
      description: description,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
  };
};

// Structured data for Google. The "<" escape keeps a product name from closing the script tag.
export const productJsonLd = (product: SeoProduct) => {
  const price = onlinePriceCents(
    product.priceCents,
    product.onlineDiscountPercent,
  );
  const image = previewImage(mainImageUrl(product));
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}${routes.productDetails(product.slug)}`,
      priceCurrency: product.currency.toUpperCase(),
      price: (price / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };
  if (image) data.image = [image];
  if (product.brand) data.brand = { "@type": "Brand", name: product.brand };

  // only real ratings: Google penalizes made-up ones
  if (product.numReviews > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(product.rating),
      reviewCount: product.numReviews,
    };
  }
  return JSON.stringify(data).replace(/</g, "\\u003c");
};
