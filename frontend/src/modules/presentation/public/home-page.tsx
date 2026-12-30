"use client";

import { routes } from "@/config/routes";
import { useHomeCatalog } from "@/hooks/use-home-catalog";
import CategoryTiles from "@/modules/components/home/category-tiles";
import HeroSlider from "@/modules/components/home/hero-slider";
// import HomeHero from "@/modules/components/home/home-hero";
import ProductRow from "@/modules/components/home/product-row";
import TrustStrip from "@/modules/components/home/trust-strip";

const HomePage = () => {
  const {
    categories,
    featured,
    newest,
    loadingCategories,
    loadingFeatured,
    loadingNewest,
    featuredError,
    newestError,
  } = useHomeCatalog();

  return (
    <div className="space-y-12 p-4">
      {/* HERO */}
      {/* <HomeHero /> */}
      <HeroSlider />
      {/* TRUST STRIP */}
      <TrustStrip />
      {/* CATEGORY TILES */}
      <CategoryTiles categories={categories} loading={loadingCategories} />
      {/* CATALOG */}
      <ProductRow
        id="featured"
        title="Productos destacados"
        href={routes.catalog}
        products={featured}
        loading={loadingFeatured}
        error={featuredError}
      />
      <ProductRow
        title="Novedades"
        subtitle="Recién agregados a la tienda"
        href={routes.catalog}
        products={newest}
        loading={loadingNewest}
        error={newestError}
      />
    </div>
  );
};

export default HomePage;
