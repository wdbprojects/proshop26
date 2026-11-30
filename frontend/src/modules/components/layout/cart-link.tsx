"use client";

import Link from "next/link";
import { useCartCount } from "@/hooks/use-cart-count";
import { routes } from "@/config/routes";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { ShoppingCartIcon } from "lucide-react";
import { ripple } from "@/lib/ripple";

const CartLink = () => {
  const { count } = useCartCount();
  const total = count ?? 0;

  return (
    <Link
      href={routes.cart}
      onPointerDown={ripple}
      aria-label={
        total > 0
          ? `Carrito, ${total} ${total === 1 ? "artículo" : "artículos"}`
          : "Carrito"
      }
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        "lg:w-auto lg:gap-2 lg:px-3",
      )}
    >
      <span className="relative flex">
        <ShoppingCartIcon className="size-5" />
        {total > 0 && (
          <span className="bg-primary text-primary-foreground absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums">
            {total > 99 ? "99+" : total}
          </span>
        )}
      </span>
      <span className="hidden text-xs font-medium lg:inline">Carrito</span>
    </Link>
  );
};

export default CartLink;
