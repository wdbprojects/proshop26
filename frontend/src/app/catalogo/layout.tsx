import { LayoutPropsMain } from "@/config/types";
import CatalogLayout from "@/modules/layouts/catalog-layout";
import { cookies } from "next/headers";

const CatalogLayoutMain = async ({ children }: LayoutPropsMain) => {
  const cookieStore = await cookies();
  const saved = cookieStore.get("sidebar_state")?.value;
  const defaultOpen = saved === undefined ? true : saved === "true";
  return <CatalogLayout defaultOpen={defaultOpen}>{children}</CatalogLayout>;
};

export default CatalogLayoutMain;
