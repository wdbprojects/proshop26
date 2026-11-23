import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { CategorySchemaType } from "@/config/type-schemas";
import { IK_PRESETS, imageKitOptimizedUrl } from "@/lib/image-kit-url";
import { TagIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const CategoryTiles = ({
  categories,
  loading,
}: {
  categories: CategorySchemaType[];
  loading: boolean;
}) => {
  return (
    <section id="categories" className="scroll-mt-20">
      <h2 className="text-foreground mb-4 text-xl font-bold md:text-2xl">
        Shop by category
      </h2>
      <ul className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-6">
        {loading
          ? Array.from({ length: 6 }).map((_, index) => {
              return (
                <li key={index} className="w-28 shrink-0 space-y-2 sm:w-auto">
                  <Skeleton className="aspect-square w-full rounded-2xl" />
                  <Skeleton className="mx-auto h-4 w-3/4" />
                </li>
              );
            })
          : categories.map((category) => {
              const cover = category.coverImage;
              return (
                <li key={category.id} className="w-28 shrink-0 sm:w-auto">
                  <Link
                    href={`${routes.catalog}?category=${category.slug}`}
                    className="group block text-center"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl border bg-white transition group-hover:shadow-md">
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
                          sizes="(min-width: 1024px) 16vw, (min-width: 640px) 25vw, 112px"
                          className="object-contain p-3"
                        />
                      ) : (
                        <div className="text-muted-foreground flex h-full items-center justify-center">
                          <TagIcon className="size-8" aria-hidden />
                        </div>
                      )}
                    </div>
                    <span className="group-hover:text-primary mt-2 line-clamp-2 block text-sm font-medium transition-colors">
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
