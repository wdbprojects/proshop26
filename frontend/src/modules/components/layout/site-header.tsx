"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";
import { cn } from "cn";
import SearchBar from "../search/search-bar";
import AccountMenu from "./account-menu";
import AppLogo from "@/components/shared/app-logo";
import DarkMode from "@/components/shared/dark-mode";
import { Button, buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { ripple } from "@/lib/ripple";
import CartLink from "@/modules/components/layout/cart-link";
import MobileMenu from "@/modules/components/layout/mobile-menu";
import PromoBar from "@/modules/components/layout/promo-bar";
import WishlistLink from "@/modules/components/layout/wishlist-link";
import SidebarTriggerCustom from "@/modules/components/misc/sidebar-trigger-custom";

const SiteHeader = ({
  sidebar,
  promo = true,
}: {
  sidebar?: "dashboard" | "catalog";
  promo?: boolean;
}) => {
  const pathname = usePathname();
  // remember WHERE search was opened: when the page changes, it counts as closed
  const [searchPath, setSearchPath] = useState<string | null>(null);
  const searchOpen = searchPath === pathname;

  return (
    <>
      {promo && <PromoBar />}
      {/* always sticky, with or without the bar */}
      <header className="bg-card dark:bg-background sticky top-0 z-50 h-14 border-b">
        <div className="container mx-auto flex h-full items-center gap-2 px-3">
          {/* mobile search mode */}
          {searchOpen && (
            <div className="flex w-full items-center gap-2 md:hidden">
              <div className="min-w-0 flex-1">
                <SearchBar autoFocus />
              </div>
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Cerrar búsqueda"
                onClick={() => setSearchPath(null)}
              >
                <XIcon className="size-5" />
              </Button>
            </div>
          )}

          <div
            className={cn(
              "flex h-full w-full items-center gap-2",
              searchOpen && "hidden md:flex",
            )}
          >
            {sidebar && (
              <SidebarTriggerCustom isCatalog={sidebar === "catalog"} />
            )}
            <AppLogo />

            <div className="hidden min-w-0 flex-1 justify-center md:flex">
              <SearchBar autoFocus />
            </div>

            <div className="ml-auto flex items-center gap-1">
              <div className="hidden md:block">
                <DarkMode />
              </div>
              <nav className="hidden md:block">
                <Link
                  href={routes.catalog}
                  onPointerDown={ripple}
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "sm" }),
                  )}
                >
                  Catálogo
                </Link>
              </nav>
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Buscar"
                className="md:hidden"
                onClick={() => setSearchPath(pathname)}
              >
                <SearchIcon className="size-5" />
              </Button>
              <CartLink />
              <WishlistLink />
              <AccountMenu />
              {/* </div> */}
              {!sidebar && <MobileMenu />}
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default SiteHeader;
