"use client";

import { routes } from "@/config/routes";
import { Separator } from "@/components/ui/separator";
import LongDescription from "@/modules/components/products/description";
import ProductBreadcrumb from "@/modules/components/products/product-breadcrumb";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ProductType } from "@/config/type-schemas";
import ProductRatings from "./product-ratings";
import { HIGHLIGHTS } from "@/config/data";
import AddToCart from "@/modules/components/products/add-to-cart";

import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft, CheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ProductGallery from "./product-gallery";
import PriceBlock from "@/modules/components/products/price-block";
import DeliveryNote from "@/modules/components/products/delivery-note";
import WishlistButton from "../wishlist/wishlist-button";
import WhatsAppInquiry from "./whatsapp-inquiry";
import RichText from "@/components/shared/rich-text";
import { stockInfo } from "@/lib/stock-info";

const ProductDetailsContent = ({ product }: { product: ProductType }) => {
  /* const watermarkedFullUrl = primaryImage?.url
    ? imageKitWatermarkedUrl(primaryImage?.url, IK_PRESETS.productHero)
    : null; */

  const stock = stockInfo(product.stock);

  return (
    <div className="px-1 pb-4 sm:p-2 lg:p-4">
      {/* BREADCRUMB */}
      <nav className="text-muted-foreground text-sm">
        <ProductBreadcrumb productName={product.name} />
      </nav>
      <div className="mt-6 grid grid-cols-12 justify-between gap-2">
        {/* LEFT - GALLERY */}
        <div className="bg-card col-span-12 w-full self-start rounded-lg border p-3 sm:order-1 sm:col-span-12 lg:order-2 lg:col-span-5">
          <ProductGallery images={product.images ?? []} name={product.name} />
        </div>

        {/* CENTER - PRODUCT INFO */}
        <div className="bg-card col-span-12 w-full rounded-lg border px-4 py-2 pb-2 sm:order-2 sm:col-span-5 lg:order-3 lg:col-span-4">
          <div>
            {product.category?.name && (
              <Badge variant="secondary">{product.category.name}</Badge>
            )}
            <h1 className="text-foreground mt-3 text-2xl font-semibold tracking-tight">
              {product.name}
            </h1>
            <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
              {product.description}
            </p>
          </div>
          <div className="mt-2">
            <ProductRatings
              value={Number(product.rating)}
              numReviews={product.numReviews}
              size={14}
            />
          </div>
          <Separator className="my-3" />
          <PriceBlock
            listCents={product.priceCents}
            currency={product.currency}
            discountPercent={product.onlineDiscountPercent}
            large
            note
          />
          <Separator className="my-3" />

          <ul className="w-full text-sm">
            {product.brand && (
              <li className="mb-1 grid grid-cols-[110px_1fr]">
                <span className="font-bold">Marca:</span>
                <span>{product.brand}</span>
              </li>
            )}
          </ul>

          <Separator className="my-3" />

          {product.longDescription && (
            // <>
            //   <LongDescription longDescription={product.longDescription} />
            // </>
            <div className="space-y-2 pb-2">
              <h3 className="font-bold">Descripción:</h3>
              <RichText
                html={product?.longDescription}
                className="text-muted-foreground text-xs"
              />
            </div>
          )}
        </div>
        {/* RIGHT - CALL TO ACTION */}
        <div className="bg-card col-span-12 w-full rounded-lg border px-4 py-0 pb-2 sm:order-2 sm:col-span-5 lg:order-3 lg:col-span-3">
          <PriceBlock
            listCents={product.priceCents}
            currency={product.currency}
            discountPercent={product.onlineDiscountPercent}
            large
            className="mt-3"
          />
          <Separator className="mt-2" />

          <div className="mt-2 w-full">
            <Badge
              variant="outline"
              className={cn("text-[11px]", stock.className)}
            >
              {stock.text}
            </Badge>
          </div>
          <Separator className="my-3" />
          <AddToCart productId={product.id} stock={product.stock} />
          <WhatsAppInquiry name={product.name} slug={product.slug} />

          <WishlistButton
            productId={product.id}
            variant="full"
            className="w-full"
          />
          <DeliveryNote />
          <ul className="border-muted/30 bg-muted/40 mt-2 space-y-2 border px-2 py-3 shadow-sm">
            {HIGHLIGHTS.map((item) => {
              return (
                <li
                  key={item}
                  className="text-foreground/90 flex items-center gap-2 text-xs"
                >
                  <CheckIcon className="text-primary size-4 shrink-0" />
                  <span>{item}</span>
                </li>
              );
            })}
          </ul>
          <Separator className="mt-4 mb-3" />
          <Link
            href={routes.catalog}
            className={cn(
              buttonVariants({ size: "lg", variant: "secondary" }),
              "text-foreground/70 flex min-w-50 items-center justify-center",
            )}
          >
            <ArrowLeft className="size-4" />
            <span>Seguir comprando</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsContent;
