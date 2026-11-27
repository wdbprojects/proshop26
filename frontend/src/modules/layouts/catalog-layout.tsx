import { SidebarProvider } from "@/components/ui/sidebar";
import { LayoutPropsMain } from "@/config/types";
import { cookies } from "next/headers";
import SiteHeader from "@/modules/components/layout/site-header";
import CatalogSidebar from "@/modules/sidebars/catalog-sidebar";

const CatalogLayout = async ({ children }: LayoutPropsMain) => {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <SiteHeader sidebar="catalog" />
      <div className="container mx-auto flex w-full items-start gap-4 px-3 pt-18">
        <CatalogSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </SidebarProvider>
  );
};

export default CatalogLayout;
