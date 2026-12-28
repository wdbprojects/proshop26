"use client";

import { routes } from "@/config/routes";
import { ONLINE_DISCOUNT_PERCENT } from "@/config/store";
import { ProductType } from "@/config/type-schemas";
import { IK_PRESETS, imageKitOptimizedUrl } from "@/lib/image-kit-url";
import { cn } from "cn";
import { PackageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import WishlistButton from "@/modules/components/wishlist/wishlist-button";
import PriceBlock from "@/modules/components/products/price-block";

const HomeProductCard = ({ product }: { product: ProductType }) => {
  const image =
    product.images?.find((img) => {
      return img.isPrimary;
    }) ?? product.images?.[0];
  const outOfStock = product.stock <= 0;
  const percent = product.onlineDiscountPercent ?? ONLINE_DISCOUNT_PERCENT;
  const href = routes.productDetails(product.slug);

  return (
    <article className="group/card bg-card hover:shadoe-lg flex h-full flex-col overflow-hidden rounded-xl border transition-shadow">
      <div className="relative">
        <Link href={href} className="relative block h-48 bg-white sm:h-52">
          {image ? (
            <Image
              src={
                imageKitOptimizedUrl(image.url, IK_PRESETS.catalogCard) ??
                image.url
              }
              alt={image.alt || product.name}
              fill
              sizes="(min-width: 1280px) 16vw, (min-width: 768px) 25vw, 46vw"
              className={cn(
                "object-contain p-3 transition-transform duration-300 group-hover/card:scale-[1.04]",
                outOfStock && "opacity-40",
              )}
            />
          ) : (
            <div className="text-muted-foreground flex h-full items-center justify-center">
              <PackageIcon className="size-12" aria-hidden />
            </div>
          )}
        </Link>
        {outOfStock ? (
          <span className="bg-foreground text-background py-0.05 absolute top-2 left-2 rounded-md px-1.5 text-[11px] font-bold">
            Agotado
          </span>
        ) : (
          percent > 0 && (
            <span className="bg-primary text-primary-foreground absolute top-2 left-2 rounded-md px-1.5 py-0.5 text-[11px] font-bold">
              -{percent}% en línea
            </span>
          )
        )}
        <WishlistButton
          productId={product.id}
          className="absolute top-2 right-2"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Link
          href={href}
          className="hover:text-primary transform-colors line-clamp-2 min-h-10 text-sm leading-5 font-medium"
        >
          {product.name}
        </Link>
        <PriceBlock
          listCents={product.priceCents}
          currency={product.currency}
          discountPercent={product.onlineDiscountPercent}
          className="mt-auto"
        />
      </div>
    </article>
  );
};

export default HomeProductCard;
