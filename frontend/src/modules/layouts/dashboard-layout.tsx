import RoleGuard from "@/components/shared/role-guard";
import { SidebarProvider } from "@/components/ui/sidebar";
import { LayoutPropsMain } from "@/config/types";
import SiteHeader from "@/modules/components/layout/site-header";
import DashboardSidebar from "@/modules/sidebars/dashboard-sidebar";
import { cookies } from "next/headers";

const DashboardLayout = async ({ children }: LayoutPropsMain) => {
  const cookieStore = await cookies();
  const saved = cookieStore.get("sidebar_state")?.value;
  const defaultOpen = saved === undefined ? true : saved === "true";

  return (
    <RoleGuard>
      <SidebarProvider defaultOpen={defaultOpen} className="flex-col">
        <SiteHeader sidebar="dashboard" promo={false} />
        <div className="container mx-auto flex w-full flex-1">
          <DashboardSidebar />
          <main className="min-w-0 flex-1">
            <div className="px-4 py-2">{children}</div>
          </main>
        </div>
      </SidebarProvider>
    </RoleGuard>
  );
};

export default DashboardLayout;
