"use client";

import { useTransition } from "react";
import { apiFetch } from "@/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ICart } from "@/types/cart";
import {
  CART_QUERY_KEY,
  CartResponse,
  useCartQuery,
} from "@/hooks/use-cart-query";
import { routes } from "@/config/routes";
import { toast } from "@/components/ui/toast";
import { cartHasIssues } from "@/lib/cart-issues";
import { fetchCart } from "@/hooks/use-cart-query";

export const useCartPage = () => {
  const [checkoutLoading, startCheckoutTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data: cartData,
    isLoading: cartLoading,
    isError: cartError,
  } = useCartQuery({ poll: true });

  const items = cartData?.cart.items ?? [];

  /* Shared optimistic-update helper: apply a local change to the cached cart immediately, roll back on failure, and adopt the server's response as the new truth on success. Both mutations below use this same pattern so a stock-limit clamp from the server always wins.  */
  const applyOptimisticUpdate = async (updater: (previous: ICart) => ICart) => {
    await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY });
    const previous = queryClient.getQueryData<CartResponse>(CART_QUERY_KEY);
    if (previous) {
      queryClient.setQueryData<CartResponse>(CART_QUERY_KEY, {
        cart: updater(previous.cart),
      });
    }
    return { previous: previous };
  };

  const rollback = (previous?: CartResponse) => {
    if (previous) {
      queryClient.setQueryData(CART_QUERY_KEY, previous);
    }
  };

  const setQuantityMutation = useMutation({
    mutationFn: ({
      cartItemId,
      quantity,
    }: {
      cartItemId: string;
      quantity: number;
    }) =>
      apiFetch<CartResponse>(`/api/cart/items/${cartItemId}`, {
        method: "PATCH",
        body: { quantity: quantity },
      }),
    onMutate: ({ cartItemId, quantity }) =>
      applyOptimisticUpdate((previousCart) => ({
        ...previousCart,
        items:
          quantity <= 0
            ? previousCart.items.filter((item) => item.id !== cartItemId)
            : previousCart.items.map((item) =>
                item.id === cartItemId ? { ...item, quantity: quantity } : item,
              ),
      })),
    onError: (err: Error, _vars, context) => {
      rollback(context?.previous);
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      toast.add({
        type: "error",
        title: "Error",
        description: err.message || "No se pudo actualizar el carrito",
      });
    },
    onSuccess: (data) => queryClient.setQueryData(CART_QUERY_KEY, data),
  });

  const removeItemMutation = useMutation({
    mutationFn: (cartItemId: string) =>
      apiFetch<CartResponse>(`/api/cart/items/${cartItemId}`, {
        method: "DELETE",
      }),
    onMutate: (cartItemId) =>
      applyOptimisticUpdate((previousCart) => ({
        ...previousCart,
        items: previousCart.items.filter((item) => item.id !== cartItemId),
      })),
    onError: (_err, _vars, context) => rollback(context?.previous),
    onSuccess: (data) => queryClient.setQueryData(CART_QUERY_KEY, data),
  });

  /* Kept the same (productId, quantity) signature the component already calls with, since cart-items.tsx passes line.productId today  */
  const setQuantity = (cartItemId: string, quantity: number) => {
    setQuantityMutation.mutate({ cartItemId, quantity: Math.max(0, quantity) });
  };

  const removeItem = (cartItemId: string) => {
    removeItemMutation.mutate(cartItemId);
  };

  /* Comes straight from the server's denormalized total - no more client-side reduce() over a locally-joined product list */
  const subTotal = cartData?.cart.itemsPriceCents ?? 0;

  const checkout = () => {
    startCheckoutTransition(async () => {
      // always look at the real stock first, never at what is on screen
      let fresh;
      try {
        fresh = await queryClient.fetchQuery({
          queryKey: CART_QUERY_KEY,
          queryFn: fetchCart,
          staleTime: 0,
        });
      } catch {
        toast.add({
          type: "error",
          title: "Error",
          description: "No se pudo verificar el inventario. Itente de nuevo.",
        });
        return;
      }
      if (cartHasIssues(fresh.cart.items)) {
        toast.add({
          type: "error",
          title: "Su carrito cambió",
          description:
            "El inventario cambió. Revise los productos marcados antes de continuar.",
        });
        return;
      }
      router.push(routes.checkout);
    });
  };

  return {
    items: items,
    setQuantity: setQuantity,
    removeItem: removeItem,
    cartLoading: cartLoading,
    cartError: cartError,
    subTotal: subTotal,
    checkout: checkout,
    checkoutLoading: checkoutLoading,
  };
};
