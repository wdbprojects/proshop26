"use client";

import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import ProductFilters from "@/modules/components/catalog/product-filters";
import { useProductsCatalog } from "@/hooks/use-products-catalog";
import NavUser from "@/modules/components/sidebar/nav-user";
import { Separator } from "@/components/ui/separator";

const CatalogSidebarContent = () => {
  const catalog = useProductsCatalog({ limit: 12 });
  return (
    <>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent className="mt-2 mb-10">
            <ProductFilters
              facets={catalog.facets}
              selectedBrands={catalog.selectedBrands}
              toggleBrand={catalog.toggleBrand}
              minPrice={catalog.minPrice}
              maxPrice={catalog.maxPrice}
              setPriceRange={catalog.setPriceRange}
              clearFilters={catalog.clearFilters}
              hasActiveFilters={catalog.hasActiveFilters}
              categoryFilter={catalog.categoryFilter}
              categoryChipsLoading={catalog.categoryChipsLoading}
              categories={catalog.categories}
              setCategory={catalog.setCategory}
              q={catalog.q}
              sort={catalog.sort}
              setSort={catalog.setSort}
            />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <Separator />
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </>
  );
};

export default CatalogSidebarContent;
