"use client";

import { CategoriesResponse, ProductType } from "@/config/type-schemas";
import { apiFetch } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

type ProductsList = { products: ProductType[] };

export const useHomeCatalog = () => {
  const { data: categoriesData, isLoading: loadingCategories } =
    useQuery<CategoriesResponse>({
      queryKey: ["product-categories"],
      queryFn: () => apiFetch("/api/products/categories", { method: "GET" }),
    });
  // the backend falls back to the newest products when nothing is flagged featured
  const featuredQuery = useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => {
      return apiFetch<ProductsList>("/api/products?featured=true&limit=12", {
        method: "GET",
      });
    },
  });

  const newestQuery = useQuery({
    queryKey: ["products", "newest"],
    queryFn: () => {
      return apiFetch<ProductsList>("/api/products?sort=newest&limit=16", {
        method: "GET",
      });
    },
  });

  const featured = featuredQuery.data?.products ?? [];
  const featuredIds = new Set(
    featured.map((product) => {
      return product.id;
    }),
  );
  const newest = (newestQuery.data?.products ?? [])
    .filter((product) => {
      return !featuredIds.has(product.id);
    })
    .slice(0, 12);

  return {
    categories: categoriesData?.categories ?? [],
    featured: featured,
    newest: newest,
    loadingCategories: loadingCategories,
    loadingFeatured: featuredQuery.isLoading,
    loadingNewest: newestQuery.isLoading || featuredQuery.isLoading,
    featuredError: featuredQuery.error,
    newestError: newestQuery.error,
  };
};
