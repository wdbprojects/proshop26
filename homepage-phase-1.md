# Homepage, phase 1: promo bar, wishlist icon, product carousels

No database or backend changes. All paths are inside `frontend/`.

---

## 1. NEW `src/modules/components/layout/promo-bar.tsx`

```tsx
import { DELIVERY_SHORT, ONLINE_DISCOUNT_PERCENT } from "@/config/store";
import { QrCodeIcon, TruckIcon } from "lucide-react";

const PromoBar = () => {
  return (
    <div className="border-b bg-orange-50 dark:bg-orange-950/40">
      <div className="container mx-auto flex min-h-9 items-center justify-center gap-4 px-3 py-1.5 text-center text-xs sm:text-sm">
        <p className="flex items-center gap-2">
          <QrCodeIcon className="text-primary size-4 shrink-0" aria-hidden />
          <span>
            <strong>{ONLINE_DISCOUNT_PERCENT}% de descuento</strong> pagando en
            línea con QR o tarjeta
          </span>
        </p>
        <span aria-hidden className="bg-border hidden h-4 w-px md:block" />
        <p className="hidden items-center gap-2 md:flex">
          <TruckIcon className="text-primary size-4 shrink-0" aria-hidden />
          <span>{DELIVERY_SHORT}</span>
        </p>
      </div>
    </div>
  );
};

export default PromoBar;
```

---

## 2. EDIT `src/hooks/use-wishlist.ts`

In `useWishlistIds`, replace the last two lines of the function:

```ts
  const ids = query.data?.ids ?? [];
  return {
    has: (productId: string) => {
      return ids.includes(productId);
    },
    count: ids.length,
  };
```

---

## 3. NEW `src/modules/components/layout/wishlist-link.tsx`

```tsx
"use client";

import Link from "next/link";
import { HeartIcon } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useUser } from "@/hooks/use-session";
import { useWishlistIds } from "@/hooks/use-wishlist";
import { ripple } from "@/lib/ripple";

const WishlistLink = () => {
  const { isAuthenticated } = useUser();
  const { count } = useWishlistIds();
  const total = isAuthenticated ? count : 0;

  return (
    <Link
      href={isAuthenticated ? routes.wishlist : routes.login}
      onPointerDown={ripple}
      aria-label={total > 0 ? `Favoritos, ${total} guardados` : "Favoritos"}
      className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }))}
    >
      <span className="relative flex">
        <HeartIcon className="size-5" />
        {total > 0 && (
          <span className="bg-primary text-primary-foreground absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums">
            {total > 99 ? "99+" : total}
          </span>
        )}
      </span>
    </Link>
  );
};

export default WishlistLink;
```

---

## 4. EDIT `src/modules/components/layout/site-header.tsx`

The bar scrolls away and the header sticks to the top. That way you don't have to recalculate any `pt-14` or `top-20` offsets.

**4a. Add imports**

```tsx
import PromoBar from "@/modules/components/layout/promo-bar";
import WishlistLink from "@/modules/components/layout/wishlist-link";
```

**4b. Replace the component's first line**

```tsx
const SiteHeader = ({
  sidebar,
  promo = false,
}: {
  sidebar?: "dashboard" | "catalog";
  promo?: boolean;
}) => {
```

**4c. Replace the opening `<header ...>` tag** (note the new `<>` and `PromoBar`)

```tsx
    <>
      {promo && <PromoBar />}
      <header
        className={cn(
          "bg-card dark:bg-background inset-x-0 top-0 z-50 h-14 border-b",
          promo ? "sticky" : "fixed",
        )}
      >
```

and after the closing `</header>` add:

```tsx
    </>
```

**4d. Add the heart right before `<CartLink />`**

```tsx
            <WishlistLink />
            <CartLink />
```

---

## 5. EDIT the layouts

`src/modules/layouts/public-layout.tsx`, replace the returned JSX (`pt-14` is gone):

```tsx
    <div className="flex min-h-svh flex-col">
      <SiteHeader promo />
      <main className="container mx-auto flex-1">{children}</main>
      <FooterMain />
    </div>
```

`src/modules/layouts/catalog-layout.tsx`, do the same **only** inside `if (!isCatalog)` (the product page):

```tsx
      <div className="flex min-h-svh flex-col">
        <SiteHeader promo />
        <main className="container mx-auto flex-1">{children}</main>
        <FooterMain />
      </div>
```

---

## 6. NEW `src/modules/components/home/home-product-card.tsx`

About 300px tall. `CatalogProductCard` stays as it is for the catalog and favorites.

```tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { PackageIcon } from "lucide-react";
import { cn } from "cn";
import { routes } from "@/config/routes";
import { ProductType } from "@/config/type-schemas";
import { ONLINE_DISCOUNT_PERCENT } from "@/config/store";
import { IK_PRESETS, imageKitOptimizedUrl } from "@/lib/image-kit-url";
import PriceBlock from "@/modules/components/products/price-block";
import WishlistButton from "@/modules/components/wishlist/wishlist-button";

const HomeProductCard = ({ product }: { product: ProductType }) => {
  const image =
    product.images?.find((img) => {
      return img.isPrimary;
    }) ?? product.images?.[0];
  const outOfStock = product.stock <= 0;
  const percent = product.onlineDiscountPercent ?? ONLINE_DISCOUNT_PERCENT;
  const href = routes.productDetails(product.slug);

  return (
    <article className="group/card bg-card flex h-full flex-col overflow-hidden rounded-xl border transition-shadow hover:shadow-lg">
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
          <span className="bg-foreground text-background absolute top-2 left-2 rounded-md px-1.5 py-0.5 text-[11px] font-bold">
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
          className="hover:text-primary line-clamp-2 min-h-10 text-sm leading-5 font-medium transition-colors"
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
```

---

## 7. REPLACE `src/modules/components/home/product-row.tsx`

Arrows appear on hover (or keyboard focus) and only when there is somewhere to go. On phones you swipe, and part of the next card shows.

```tsx
"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorCard from "@/components/shared/error-card";
import { ProductType } from "@/config/type-schemas";
import HomeProductCard from "@/modules/components/home/home-product-card";

const ITEM = "basis-[46%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-1/6";

const ARROW =
  "bg-background dark:bg-card hidden size-10 rounded-full opacity-0 shadow-lg transition-opacity group-hover/row:opacity-100 focus-visible:opacity-100 disabled:hidden md:inline-flex";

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
```

---

## Check

1. `tsc --noEmit` in `frontend/`.
2. Home: hover a row, arrows appear; at the first card there is no left arrow.
3. Tap a heart: the header badge changes right away.
4. Scroll down: the promo bar leaves, the header stays.
5. Check light mode and a phone width.
6. Cart, checkout and a product page: nothing hidden under the header and no extra gap.
