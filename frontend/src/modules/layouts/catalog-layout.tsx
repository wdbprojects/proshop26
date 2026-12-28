"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SidebarProvider } from "@/components/ui/sidebar";
import SiteHeader from "@/modules/components/layout/site-header";
import CatalogSidebar from "@/modules/sidebars/catalog-sidebar";
import FooterMain from "@/modules/components/layout/footer-main";
import { SHOW_PROMO_BAR } from "@/config/store";

const CatalogLayout = ({
  children,
  defaultOpen,
}: {
  children: ReactNode;
  defaultOpen: boolean;
}) => {
  const pathname = usePathname();
  const isCatalog = pathname === "/catalogo";

  if (!isCatalog) {
    return (
      <div className="flex min-h-svh flex-col">
        <SiteHeader promo={SHOW_PROMO_BAR} />
        <main className="container mx-auto flex-1 pt-0">{children}</main>
        <FooterMain />
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={defaultOpen} className="flex-col">
      <SiteHeader sidebar="catalog" promo={SHOW_PROMO_BAR} />
      <div className="container mx-auto flex w-full flex-1 items-start gap-4 px-3 pt-3">
        <CatalogSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </SidebarProvider>
  );
};

export default CatalogLayout;
