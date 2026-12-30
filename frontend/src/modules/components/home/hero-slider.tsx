import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { IHeroSlide } from "@/config/type-schemas";
import { apiFetch } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import HomeHero from "@/modules/components/home/hero-slider";
import Link from "next/link";
import Image from "next/image";
import { imageKitOptimizedUrl } from "@/lib/image-kit-url";
import PriceBlock from "../products/price-block";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { ArrowRightIcon, PauseIcon, PlayIcon } from "lucide-react";

const SLIDE_MS = 6000;

const ARROW =
  "bg-background dark:bg-card dark:hover:bg-muted hidden size-10 rounded-full opacity-0 shadow-lg transition-opacity group-hover/hero:opacity-100 focus-visible:opacity-100 md:inline-flex";

const slideHref = (slide: IHeroSlide) => {
  return slide.target.type === "product"
    ? routes.productDetails(slide.target.slug)
    : `${routes.catalog}?category=${slide.target.slug}`;
};

const HeroSlider = () => {
  const { data, isLoading } = useQuery<{ slides: IHeroSlide[] }>({
    queryKey: ["hero-slides", "public"],
    queryFn: () => {
      return apiFetch<{ slides: IHeroSlide[] }>("/api/hero-slides", {
        method: "GET",
      });
    },
    staleTime: 60 * 1000,
  });
  const slides = data?.slides ?? [];
  const count = slides.length;

  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(true);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => {
      setCurrent(api.selectedScrollSnap());
    };
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  // "current" is a dependency so the timer restarts after a manual change
  useEffect(() => {
    if (!api || count < 2 || hovered || stopped) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      api.scrollNext();
    }, SLIDE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [api, count, current, hovered, stopped]);

  if (isLoading) return <Skeleton className="h-90 w-full rounded-2xl" />;
  if (count === 0) return <HomeHero />;

  return (
    <section
      onMouseEnter={() => {
        setHovered(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
      }}
      onFocus={() => {
        setHovered(true);
      }}
      onBlur={() => {
        setHovered(false);
      }}
    >
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        className="group/hero"
        aria-label="Ofertas"
      >
        <CarouselContent>
          {slides.map((slide, index) => {
            const href = slideHref(slide);
            return (
              <CarouselItem key={slide.id} inert={index !== current}>
                <div className="dark:from-card dark:via-card dark:to-background grid h-full overflow-hidden rounded-2xl border bg-linear-to-br from-orange-50 via-white to-amber-50 lg:h-90 lg:grid-cols-2">
                  <Link
                    href={href}
                    className="relative m-3 block h-52 overflow-hidden rounded-xl bg-white lg:h-auto"
                  >
                    {slide.image && (
                      <Image
                        src={
                          imageKitOptimizedUrl(slide.image, {
                            w: 1000,
                            h: 720,
                          }) ?? slide.image
                        }
                        alt={slide.product?.name ?? slide.title}
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        loading={index === 0 ? "eager" : "lazy"}
                        className="object-contain p-3"
                      />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-col items-start justify-center gap-3 p-5 lg:px-12">
                    {slide.eyebrow && (
                      <p className="text-primary text-xs font-semibold tracking-widest uppercase">
                        {slide.eyebrow}
                      </p>
                    )}
                    <h2 className="text-foreground line-clamp-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
                      {slide.title}
                    </h2>
                    {slide.subtitle && (
                      <p className="text-muted-foreground line-clamp-2 text-sm sm:text-base">
                        {slide.subtitle}
                      </p>
                    )}
                    {slide.product && (
                      <PriceBlock
                        listCents={slide.product.priceCents}
                        currency={slide.product.currency}
                        discountPercent={slide.product.onlineDiscountPercent}
                        large
                      />
                    )}
                    <Link
                      href={href}
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "rounded-full px-6 font-semibold",
                      )}
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRightIcon className="size-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        {count > 1 && (
          <>
            <CarouselPrevious className={cn(ARROW, "left-2")} />
            <CarouselNext className={cn(ARROW, "right-2")} />
          </>
        )}
      </Carousel>

      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {slides.map((slide, index) => {
            return (
              <button
                key={slide.id}
                type="button"
                aria-label={`Ver anuncio ${index + 1}`}
                aria-current={index === current}
                onClick={() => {
                  api?.scrollTo(index);
                }}
                className={cn(
                  "h-2 rounded-full transition-all",
                  index === current ? "bg-primary w-6" : "bg-border w-2",
                )}
              />
            );
          })}
          <button
            type="button"
            aria-label={stopped ? "Reanudar anuncios" : "Pausar anuncios"}
            onClick={() => {
              setStopped((value) => {
                return !value;
              });
            }}
            className="text-muted-foreground hover:text-foreground ml-2"
          >
            {stopped ? (
              <PlayIcon className="size-3.5" />
            ) : (
              <PauseIcon className="size-3.5" />
            )}
          </button>
        </div>
      )}
    </section>
  );
};

export default HeroSlider;
