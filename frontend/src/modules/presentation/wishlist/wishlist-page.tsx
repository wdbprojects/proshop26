"use client";

import { useWishlistProducts } from "@/hooks/use-wishlist";
import ErrorCard from "@/components/shared/error-card";
import { HeartIcon } from "lucide-react";
import CatalogProductCard from "@/modules/components/catalog/catalog-product-card";
import { Card, CardContent } from "@/components/ui/card";
import { routes } from "@/config/routes";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const GRID =
  "grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

const WishlistPage = () => {
  const { data, isLoading, isError } = useWishlistProducts();

  if (isError) return <ErrorCard />;
  const list = data?.products ?? [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <HeartIcon className="text-primary size-7" />
          <span>Mis favoritos</span>
        </h1>
        {!isLoading && (
          <p className="text-muted-foreground text-sm">
            {list.length}{" "}
            {list.length === 1 ? "producto guardado" : "productos guardados"}
          </p>
        )}
      </div>
      {isLoading ? (
        <ul className={GRID}>
          {Array.from({ length: 5 }).map((_, index) => {
            return (
              <li key={index} className="space-y-2">
                <Skeleton className="aspect-4/5 w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
              </li>
            );
          })}
        </ul>
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <HeartIcon className="text-muted-foreground size-10" />
            <p className="font-medium">Aún no tiene favoritos</p>
            <p className="text-muted-foreground max-w-sm text-sm">
              Toque el corazón de cualquier producto para guardarlo aquí.
            </p>
            <Link
              href={routes.catalog}
              className={buttonVariants({ variant: "default" })}
            >
              Ver catálogo de productos
            </Link>
          </CardContent>
        </Card>
      ) : (
        <ul className={GRID}>
          {list.map((product) => {
            return (
              <li key={product.id}>
                <CatalogProductCard product={product} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default WishlistPage;
