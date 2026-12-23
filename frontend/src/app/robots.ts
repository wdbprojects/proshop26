import { INDEXING_ALLOWED, SITE_URL } from "@/config/site";
import { MetadataRoute } from "next";

const robots = (): MetadataRoute.Robots => {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/cart",
        "/checkout",
        "/orders",
        "/auth",
      ],
    },
    ...(INDEXING_ALLOWED ? { sitemap: `${SITE_URL}/sitemap.xml` } : {}),
  };
};

export default robots;
