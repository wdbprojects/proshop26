import { MetadataRoute } from "next";
import { routes } from "@/config/routes";
import { INDEXING_ALLOWED, SITE_URL } from "@/config/site";
import { fetchSitemapProducts } from "@/lib/server-api";

export const revalidate = 3600;

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  if (!INDEXING_ALLOWED) return [];
  const products = await fetchSitemapProducts();

  return [
    { url: `${SITE_URL}${routes.home}`, changeFrequency: "daily", priority: 1 },
    {
      url: `${SITE_URL}${routes.products}`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...products.map((product) => {
      return {
        url: `${SITE_URL}${routes.productDetails(product.slug)}`,
        lastModified: new Date(product.updatedAt),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      };
    }),
  ];
};

export default sitemap;
