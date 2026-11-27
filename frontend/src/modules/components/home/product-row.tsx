import { buttonVariants } from "@/components/ui/button";
import { ProductType } from "@/config/type-schemas";
import { cn } from "cn";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import CategoriesProducts from "../catalog/categories-products";

const ProductRow = ({
  id,
  title,
  subtitle,
  href,
  products,
  loading,
  error,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  href: string;
  products: ProductType[];
  loading: boolean;
  error: Error | null;
}) => {
  // an empty row on the home page is just noise

  if (!loading && !error && products.length === 0) return null;

  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-foreground text-xl font-bold md:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="text-muted-foreground text-sm">{subtitle}</p>
          )}
        </div>
        <Link
          href={href}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "shrink-0",
          )}
        >
          <span>Ver todos</span>
          <ArrowRightIcon className="size-3.5" aria-hidden />
        </Link>
      </div>
      <CategoriesProducts
        loadingProducts={loading}
        error={error}
        products={products}
      />
    </section>
  );
};

export default ProductRow;
