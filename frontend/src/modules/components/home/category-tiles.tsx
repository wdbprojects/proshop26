import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { CategorySchemaType } from "@/config/type-schemas";
import { IK_PRESETS, imageKitOptimizedUrl } from "@/lib/image-kit-url";
import { TagIcon } from "lucide-react";

const CategoryTiles = ({
  categories,
  loading,
}: {
  categories: CategorySchemaType[];
  loading: boolean;
}) => {
  if (!loading && categories.length === 0) return null;

  return (
    <section id="categories" className="scroll-mt-20">
      <h2 className="text-foreground mb-3 text-xl font-bold md:text-2xl">
        Comprar por categoría
      </h2>
      <ul className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] sm:overflow-visible">
        {loading
          ? Array.from({ length: 8 }).map((_, index) => {
              return (
                <li key={index} className="w-32 shrink-0 space-y-2 sm:w-auto">
                  <Skeleton className="aspect-3/2 w-full rounded-xl" />
                  <Skeleton className="mx-auto h-4 w-3/4" />
                </li>
              );
            })
          : categories.map((category) => {
              const cover = category.coverImage;
              return (
                <li key={category.id} className="w-32 shrink-0 sm:w-auto">
                  <Link
                    href={`${routes.catalog}?category=${category.slug}`}
                    className="group block"
                  >
                    <div className="relative aspect-3/2 overflow-hidden rounded-xl border bg-white transition group-hover:shadow-md">
                      {cover ? (
                        <Image
                          src={
                            imageKitOptimizedUrl(
                              cover,
                              IK_PRESETS.categoryTile,
                            ) ?? cover
                          }
                          alt=""
                          fill
                          sizes="(min-width: 640px) 12vw, 128px"
                          className="object-contain p-2"
                        />
                      ) : (
                        <div className="text-muted-foreground flex h-full items-center justify-center">
                          <TagIcon className="size-7" aria-hidden />
                        </div>
                      )}
                    </div>
                    <span className="group-hover:text-primary mt-1.5 line-clamp-2 block text-center text-sm font-medium transition-colors">
                      {category.name}
                    </span>
                  </Link>
                </li>
              );
            })}
      </ul>
    </section>
  );
};

export default CategoryTiles;
