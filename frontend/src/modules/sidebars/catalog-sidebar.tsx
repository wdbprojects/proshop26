"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSidebar } from "@/components/ui/sidebar";
import CatalogSidebarContent from "@/modules/components/sidebar/catalog-sidebar-content";

const CatalogSidebar = () => {
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="bg-sidebar text-sidebar-foreground p-0"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Filtros</SheetTitle>
            <SheetDescription>Filtra y ordena los productos</SheetDescription>
          </SheetHeader>
          <div className="flex h-full flex-col">
            {/* <CatalogSidebarContent /> */}
            SIDEBAR TEST
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  if (!open) return null;

  return (
    <aside className="bg-sidebar text-sidebar-foreground sticky top-18 flex max-h-[calc(100svh-5.5rem)] w-64 shrink-0 flex-col self-start overflow-hidden rounded-2xl border">
      <CatalogSidebarContent />
    </aside>
  );
};

export default CatalogSidebar;
