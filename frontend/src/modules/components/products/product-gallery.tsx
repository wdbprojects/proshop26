"use client";

import { useState } from "react";
import { ProductImageType } from "@/config/type-schemas";
import { PackageIcon, ZoomInIcon } from "lucide-react";
import Image from "next/image";
import { IK_PRESETS, imageKitOptimizedUrl } from "@/lib/image-kit-url";
import { cn } from "cn";
import ImageLightbox from "./image-lightbox";
import { Separator } from "@/components/ui/separator";

const ProductGallery = ({
  images,
  name,
}: {
  images: ProductImageType[];
  name: string;
}) => {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  const current = images[Math.min(active, images.length - 1)];

  if (!current) {
    return (
      <div className="bg-muted flex aspect-square w-full items-center justify-center rounded-md">
        <PackageIcon className="text-muted-foreground size-16" aria-hidden />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ampliar imagen"
        className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-md bg-white"
      >
        <Image
          src={imageKitOptimizedUrl(current.url, IK_PRESETS.productHero) ?? ""}
          alt={current.alt || name}
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          priority
          className="object-contain"
        />
        <span>
          <ZoomInIcon className="size-3.5" />
          Click para ampliar
        </span>
      </button>

      <Separator />

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => {
            return (
              <button
                key={image.id}
                type="button"
                aria-label={`Mostrar imagen ${index + 1}`}
                aria-current={index === active}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                className={cn(
                  "relative size-16 shrink-0 overflow-hidden rounded-md border border-gray-300! bg-white transition",
                  index === active
                    ? "border-primary! border-2"
                    : "hover:border-primary/50 border-transparent",
                )}
              >
                <Image
                  src={
                    imageKitOptimizedUrl(image.url, IK_PRESETS.cartThumb) ?? ""
                  }
                  alt=""
                  fill
                  sizes="64px"
                  className="object-contain"
                />
              </button>
            );
          })}
        </div>
      )}

      <ImageLightbox
        images={images}
        index={Math.min(active, images.length - 1)}
        onIndexChange={setActive}
        open={open}
        onOpenChange={setOpen}
        name={name}
      />
    </div>
  );
};

export default ProductGallery;
