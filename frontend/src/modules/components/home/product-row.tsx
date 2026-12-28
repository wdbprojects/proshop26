"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { ProductType } from "@/config/type-schemas";
import ErrorCard from "@/components/shared/error-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import HomeProductCard from "./home-product-card";
import { Skeleton } from "@/components/ui/skeleton";

const ITEM = "basis-[46%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-1/6";
const ARROW =
  "bg-background dark:bg-card dark:hover:bg-muted hidden size-10 rounded-full opacity-0 shadow-lg transition-opacity group-hover/row:opacity-100 focus-visible:opacity-100 disabled:hidden md:inline-flex";

const ProductRow = ({
  id,
  title,
  subtitle,
  href,
  products,
  loading,
  error,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  href: string;
  products: ProductType[];
  loading: boolean;
  error: Error | null;
}) => {
  // an empty row on the home page is just noise
  if (!loading && !error && products.length === 0) return null;

  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-foreground text-xl font-bold md:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="text-muted-foreground text-sm">{subtitle}</p>
          )}
        </div>
        <Link
          href={href}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "shrink-0",
          )}
        >
          <span>Ver todos</span>
          <ArrowRightIcon className="size-3.5" aria-hidden />
        </Link>
      </div>
      {error ? (
        <ErrorCard />
      ) : (
        <Carousel
          opts={{ align: "start", slidesToScroll: "auto" }}
          className="group/row"
          aria-label={title}
        >
          <CarouselContent className="py-1">
            {loading
              ? Array.from({ length: 6 }).map((_, index) => {
                  return (
                    <CarouselItem key={index} className={ITEM}>
                      <Skeleton className="h-75 w-full rounded-xl" />
                    </CarouselItem>
                  );
                })
              : products.map((product) => {
                  return (
                    <CarouselItem key={product.id} className={ITEM}>
                      <HomeProductCard product={product} />
                    </CarouselItem>
                  );
                })}
          </CarouselContent>
          <CarouselPrevious className={cn(ARROW, "left-2")} />
          <CarouselNext className={cn(ARROW, "right-2")} />
        </Carousel>
      )}
    </section>
  );
};

export default ProductRow;
