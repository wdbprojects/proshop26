import { cache } from "react";
import { SeoProduct } from "@/lib/seo";

const BACKEND = (process.env.BACKEND_URL ?? "").replace(/\/+$/, "");

// null means "don't know": the page still works, it just gets generic tags
export const fetchProductForSeo = cache(
  async (slug: string): Promise<SeoProduct | null> => {
    if (!BACKEND) return null;
    try {
      const response = await fetch(
        `${BACKEND}/api/products/${encodeURIComponent(slug)}`,
        { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) },
      );
      if (!response.ok) return null;
      const data = (await response.json()) as { product?: SeoProduct };
      return data.product ?? null;
    } catch {
      return null;
    }
  },
);

export const fetchSitemapProducts = async (): Promise<
  { slug: string; updatedAt: string }[]
> => {
  if (!BACKEND) return [];
  try {
    const response = await fetch(`${BACKEND}/api/products/sitemap`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    const data = (await response.json()) as {
      products?: { slug: string; updatedAt: string }[];
    };
    return data.products ?? [];
  } catch {
    return [];
  }
};
