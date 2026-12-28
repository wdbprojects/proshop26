"use client";

import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useUser } from "@/hooks/use-session";
import { useWishlistIds } from "@/hooks/use-wishlist";
import { ripple } from "@/lib/ripple";
import { cn } from "cn";
import { HeartIcon } from "lucide-react";
import Link from "next/link";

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
          <span className="bg-primary text-primary-foreground absolute -top-2 -right-2 flex h-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums">
            {total > 99 ? "99" : total}
          </span>
        )}
      </span>
    </Link>
  );
};

export default WishlistLink;
