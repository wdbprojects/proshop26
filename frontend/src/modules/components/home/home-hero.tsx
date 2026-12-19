"use client";

import { BRAND_NAME } from "@/config/brand";
import { routes } from "@/config/routes";
import { DELIVERY_TITLE, ONLINE_DISCOUNT_PERCENT } from "@/config/store";
import { cn } from "cn";

import { ArrowRightIcon, BadgePercentIcon, TruckIcon } from "lucide-react";
import Link from "next/link";
import HeroArt from "@/modules/components/home/hero-art";
import { buttonVariants } from "@/components/ui/button";
import { ripple } from "@/lib/ripple";

const BENEFITS = [
  {
    icon: BadgePercentIcon,
    title: `${ONLINE_DISCOUNT_PERCENT}% de descuento en línea`,
    text: "Pague en línea y se aplica directamente",
  },
  {
    icon: TruckIcon,
    title: DELIVERY_TITLE,
    text: 'Un "delivery" le llevará el pedido a la ubicación que Ud. marque. El costo de envío se paga al mensajero al recibir',
  },
];

const HomeHero = () => {
  return (
    <section className="dark:from-card dark:via-card dark:to-background relative overflow-hidden rounded-2xl border bg-linear-to-br from-orange-50 via-white to-amber-50 lg:max-h-90">
      {/* <div
        aria-hidden
        className="bg-brand-orange/80 dark:bg-brand-orange/50 absolute -top-16 -right-16 size-40 rounded-full lg:hidden"
      /> */}
      <div
        aria-hidden
        className="absolute inset-y-[-50] top-[-50] right-5 hidden w-full lg:block"
      >
        <HeroArt />
      </div>
      <div className="relative p-5 sm:p-8 lg:w-[60%] lg:py-7 lg:pl-10">
        <p className="text-primary text-xs font-semibold tracking-wider uppercase sm:text-sm">
          Bienvenido a {BRAND_NAME}
        </p>
        <h1 className="text-foreground mt-0 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Compre en línea,{" "}
          <span className="text-primary">
            ahorre {ONLINE_DISCOUNT_PERCENT}%
          </span>
        </h1>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {BENEFITS.map((benefit) => {
            return (
              <div
                key={benefit.title}
                className="bg-card/80 flex items-center gap-3 rounded-xl border p-3 backdrop-blur"
              >
                <benefit.icon
                  className="text-primary size-6 shrink-0"
                  aria-hidden
                />
                <div>
                  <p className="text-sm leading-tight font-semibold">
                    {benefit.title}
                  </p>
                  <p className="text-muted-foreground mt-0.5 hidden text-xs sm:block">
                    {benefit.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={routes.catalog}
            onPointerDown={ripple}
            className={cn(
              buttonVariants({ size: "default", variant: "default" }),
              "flex-1 font-semibold",
            )}
          >
            <span>Ver todos los productos</span>
            <ArrowRightIcon className="size-4" aria-hidden />
          </Link>
          <a
            href="#categories"
            onPointerDown={ripple}
            className={cn(
              buttonVariants({ size: "default", variant: "secondary" }),
              "flex-1",
            )}
          >
            Ver categorías
          </a>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
