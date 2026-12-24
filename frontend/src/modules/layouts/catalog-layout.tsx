"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SidebarProvider } from "@/components/ui/sidebar";
import SiteHeader from "@/modules/components/layout/site-header";
import CatalogSidebar from "@/modules/sidebars/catalog-sidebar";
import FooterMain from "@/modules/components/layout/footer-main";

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
      <div className="flex min-h-svh flex-col pt-14">
        <SiteHeader />
        <main className="container mx-auto flex-1">{children}</main>
        <FooterMain />
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <SiteHeader sidebar="catalog" />
      <div className="container mx-auto flex w-full items-start gap-4 px-2 pt-4">
        <CatalogSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </SidebarProvider>
  );
};

export default CatalogLayout;
