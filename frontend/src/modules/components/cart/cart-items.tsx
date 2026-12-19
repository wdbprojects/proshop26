"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { IK_PRESETS, imageKitOptimizedUrl } from "@/lib/image-kit-url";
import { cn, formatPrice } from "@/lib/utils";
import LoginButton from "@/modules/components/auth/login-button";
import { routes } from "@/config/routes";
import Image from "next/image";
import Link from "next/link";

import { ICartItemHydrated } from "@/types/cart";
import { Spinner } from "@/components/ui/spinner";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ArrowLeftIcon,
  HeadphonesIcon,
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
  Trash2Icon,
} from "lucide-react";
import SummaryTotals from "@/modules/components/cart/summary-totals";
import { useToggleWishlist, useWishlistIds } from "@/hooks/use-wishlist";
import { toast } from "@/components/ui/toast";
import { cartSavingsCents } from "@/lib/cart-savings";
import { Badge } from "@/components/ui/badge";
import { VariantProps } from "class-variance-authority";
import { cartHasIssues, cartItemIssue } from "@/lib/cart-issues";
import ConfirmDialog from "@/components/shared/confirm-dialog";

interface ICartItemProps {
  items: ICartItemHydrated[];
  /* NOTE: takes the cart_item's own id (item.id), not productId - that's what the PATCH/DELETE endpoints key on. */
  setQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  subTotal: number;
  checkout: () => void;
  checkoutLoading: boolean;
}

const LOW_STOCK = 5;
type ButtonSize = VariantProps<typeof buttonVariants>["size"];

// exact numbers are only shown when it is running low: that is the useful moment for the customer
const stockInfo = (item: ICartItemHydrated) => {
  if (item.stock <= 0) {
    return {
      text: "Agotado",
      className: "border-destructive/40 text-destructive",
    };
  }
  if (item.quantity > item.stock) {
    return {
      text: `Solo quedan ${item.stock}: ajuste la cantidad`,
      className:
        "border-amber-700/40 text-amber-700 dark:text-amber-300 dark:border-amber-300/40",
    };
  }
  if (item.stock <= LOW_STOCK) {
    return {
      text: `Quedan solo ${item.stock}`,
      className:
        "border-amber-700/40 text-amber-700 dark:text-amber-300 dark:border-amber-300/40",
    };
  }
  return {
    text: "Disponible",
    className:
      "border-green-700/40 text-green-700 dark:border-green-400/40 dark:text-green-400",
  };
};

const QuantityStepper = ({
  item,
  setQuantity,
  onRemove,
}: {
  item: ICartItemHydrated;
  setQuantity: (cartItemId: string, quantity: number) => void;
  onRemove: () => void;
}) => {
  const atMax = item.quantity >= 99 || item.quantity >= item.stock;

  return (
    <div className="inline-grid grid-cols-[2.25rem_2rem_2.25rem] items-center rounded-2xl border">
      <Button
        variant="ghost"
        size="icon-sm"
        className="justify-self-center"
        aria-label={
          item.quantity <= 1 ? "Quitar del carrito" : "Disminuir cantidad"
        }
        onClick={() => {
          if (item.quantity <= 1) {
            onRemove();
          } else {
            setQuantity(item.id, item.quantity - 1);
          }
        }}
      >
        {item.quantity <= 1 ? (
          <Trash2Icon className="size-4" aria-hidden />
        ) : (
          <MinusIcon className="size-4" aria-hidden />
        )}
      </Button>
      <span
        className="text-center text-sm font-medium tabular-nums"
        aria-live="polite"
      >
        {item.quantity}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        className="justify-self-center"
        aria-label="Aumentar cantidad"
        onClick={() => {
          setQuantity(item.id, Math.min(item.stock, item.quantity + 1));
        }}
      >
        <PlusIcon className="size-4" aria-hidden />
      </Button>
    </div>
  );
};

const WishlistAction = ({
  item,
  removeItem,
}: {
  item: ICartItemHydrated;
  removeItem: (cartItemId: string) => void;
}) => {
  const { has } = useWishlistIds();
  const toggle = useToggleWishlist();
  const saved = has(item.productId);
  const soldOut = item.stock <= 0;

  if (soldOut) {
    return (
      <Button
        variant="outline"
        size="xs"
        disabled={toggle.isPending}
        onClick={() => {
          // already a favorite: nothing to save, just take it out of the cart
          if (saved) {
            removeItem(item.id);
            toast.add({ type: "success", title: "Movido a favoritos" });
            return;
          }
          toggle.mutate(
            { productId: item.productId, save: true },
            {
              onSuccess: () => {
                removeItem(item.id);
                toast.add({ type: "success", title: "Movido a favoritos" });
              },
            },
          );
        }}
      >
        Mover a favoritos
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="xs"
      disabled={toggle.isPending}
      onClick={() => {
        toggle.mutate(
          { productId: item.productId, save: !saved },
          {
            onSuccess: () => {
              toast.add({
                type: "success",
                title: saved ? "Quitado de favoritos" : "Guardado en favoritos",
              });
            },
          },
        );
      }}
    >
      {saved ? "Quitar de favoritos" : "Guardar en favoritos"}
    </Button>
  );
};

const CartItems = ({
  items,
  setQuantity,
  removeItem,
  subTotal,
  checkout,
  checkoutLoading,
}: ICartItemProps) => {
  const [removing, setRemoving] = useState<ICartItemHydrated | null>(null);
  const { data, isPending, refetch } = authClient.useSession();

  useEffect(() => {
    refetch();
  }, [refetch]);

  if (isPending) {
    return <div>Cargando...</div>;
  }

  const currency = items[0]?.currency ?? "bob";
  const itemCount = items.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  const savings = cartSavingsCents(items);
  const hasIssues = cartHasIssues(items);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="min-w-0 space-y-3">
        <Card className="gap-0 py-0">
          <div className="flex items-baseline justify-between border-b px-4 py-3 sm:px-5">
            <h2 className="text-lg font-semibold">Productos ({itemCount})</h2>
            <span className="text-muted-foreground text-base">Precio</span>
          </div>
          <ul className="divide-y">
            {items.map((item) => {
              const stock = stockInfo(item);
              const lineTotal = item.priceCents * item.quantity;
              const listTotal = item.listPriceCents * item.quantity;
              const saved = listTotal - lineTotal;
              const issue = cartItemIssue(item);
              return (
                <li
                  key={item.id}
                  className={cn(
                    "flex gap-4 p-4 sm:gap-5 sm:p-5",
                    issue && "bg-destructive/5",
                  )}
                >
                  <Link
                    href={routes.productDetails(item.slug)}
                    className="shrink-0"
                    aria-label={item.name}
                  >
                    {item.image ? (
                      <Image
                        src={imageKitOptimizedUrl(
                          item.image,
                          IK_PRESETS.cartThumb,
                        )}
                        width={IK_PRESETS.cartThumb.w}
                        height={IK_PRESETS.cartThumb.h}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="size-24 rounded-md bg-white object-contain sm:size-32"
                      />
                    ) : (
                      <div className="bg-muted size-24 rounded-md sm:size-32" />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 gap-3">
                    {/* LEFT: its height never depends on the price column */}
                    <div className="flex min-w-0 flex-1 flex-col">
                      {item.brand && (
                        <p className="text-muted-foreground text-xs">
                          {item.brand}
                        </p>
                      )}
                      <Link
                        href={routes.productDetails(item.slug)}
                        className="line-clamp-2 text-base font-medium hover:underline sm:text-lg"
                      >
                        {item.name}
                      </Link>
                      <p className="text-muted-foreground text-sm tabular-nums">
                        {formatPrice(item.priceCents, item.currency)} c/u
                      </p>
                      <Badge
                        variant="outline"
                        className={cn(
                          "mt-1 w-fit text-[11px]",
                          stock.className,
                        )}
                      >
                        {stock.text}
                      </Badge>
                      {issue === "soldOut" && (
                        <p className="text-destructive text-xs">
                          {data?.session
                            ? "Mueva el producto a favoritos o elimínelo de su carrito antes de continuar"
                            : "Elimínelo de su carrito antes de continuar"}
                        </p>
                      )}
                      {issue === "overStock" && (
                        <div className="flex flex-wrap items-center gap-x-2">
                          <p className="text-xs text-amber-700 dark:text-amber-300">
                            Reduzca la cantidad antes de continuar.
                          </p>
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => setQuantity(item.id, item.stock)}
                          >
                            Ajustar a {item.stock}
                          </Button>
                        </div>
                      )}
                      {item.priceCentsAtAdd !== item.priceCents && (
                        <p className="text-xs text-amber-600">
                          El precio cambió desde que lo agregó (antes{" "}
                          {formatPrice(item.priceCentsAtAdd, item.currency)})
                        </p>
                      )}
                      <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2">
                        <QuantityStepper
                          item={item}
                          setQuantity={setQuantity}
                          onRemove={() => setRemoving(item)}
                        />
                        <Button
                          variant="destructive"
                          size="xs"
                          onClick={() => setRemoving(item)}
                        >
                          Eliminar
                        </Button>
                        {data?.session && (
                          <WishlistAction item={item} removeItem={removeItem} />
                        )}
                      </div>
                    </div>

                    {/* RIGHT */}
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-semibold tabular-nums sm:text-xl">
                        {formatPrice(lineTotal, item.currency)}
                      </p>
                      {saved > 0 && (
                        <>
                          <p className="text-muted-foreground text-xs tabular-nums line-through">
                            {formatPrice(listTotal, item.currency)}
                          </p>
                          <p className="text-xs font-medium text-green-700 dark:text-green-400">
                            Ahorra {formatPrice(saved, item.currency)}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Link
          href={routes.catalog}
          className={cn(
            buttonVariants({ variant: "link", size: "sm" }),
            "gap-1.5",
          )}
        >
          <ArrowLeftIcon className="size-3.5" aria-hidden />
          <span>Seguir comprando</span>
        </Link>
      </div>

      <Card className="gap-4 p-6 lg:sticky lg:top-20">
        <SummaryTotals
          itemCount={itemCount}
          subtotalCents={subTotal}
          currency={currency}
          savingsCents={savings}
        />
        <p className="text-muted-foreground text-xs">
          El envío no se cobra en línea: en La Paz y El Alto se paga al
          mensajero y por flota en la terminal. Recoger en tienda no tiene
          costo.
        </p>
        <hr />

        {!data?.session ? (
          <LoginButton variant="secondary" text="Inicie sesión para comprar" />
        ) : (
          <Button
            onClick={checkout}
            disabled={checkoutLoading || hasIssues}
            aria-busy={checkoutLoading}
            variant="default"
            size="lg"
          >
            {checkoutLoading ? (
              <div className="flex items-center justify-center gap-2">
                <Spinner />
                <span>Cargando...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <ShoppingCartIcon className="size-4" aria-hidden />
                <span>Continuar con la compra</span>
              </div>
            )}
          </Button>
        )}
        {hasIssues && (
          <p
            role="alert"
            className="text-xs text-amber-700 dark:text-amber-300"
          >
            Algunos productos superan el inventario disponible o se agotaron.
            Ajuste las cantidades o elimine los productos marcados para
            continuar.
          </p>
        )}

        <p className="text-muted-foreground flex items-start justify-center gap-2 text-xs">
          <HeadphonesIcon
            className="text-primary mt-0.5 size-3.5 shrink-0"
            aria-hidden
          />
          <span>
            Después del pago, abra su pedido para usar el{" "}
            <strong className="text-foreground">chat de soporte</strong>. Las
            invitaciones de videollamada aparecen en esa conversación.{" "}
          </span>
        </p>
      </Card>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
        title="¿Está seguro de eliminar este producto de su carrito?"
        description={
          removing ? `«${removing.name}» se quitará de su carrito` : ""
        }
        confirmLabel="Eliminar"
        destructive
        pending={false} // removal is optimistic, so there's nothing to wait for
        onConfirm={() => {
          if (!removing) return;
          removeItem(removing.id);
          setRemoving(null);
        }}
      />
    </div>
  );
};

export default CartItems;
