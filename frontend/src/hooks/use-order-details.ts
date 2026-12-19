"use client";

import { OrderDetailsResponse } from "@/config/type-schemas";
import { apiFetch } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/hooks/use-session";

export const useOrderDetails = (orderId: string) => {
  const { user } = useUser();
  const isStaff = user?.role === "support" || user?.role === "admin";

  const { data, isLoading, error } = useQuery<OrderDetailsResponse>({
    queryKey: ["order", orderId],
    queryFn: async () => {
      return apiFetch<OrderDetailsResponse>(`/api/orders/${orderId}`, {
        method: "GET",
      });
    },
    enabled: Boolean(orderId),
    // staff coordinates on the same order, so they read it more often. Polling pauses while the tab is hidden.
    refetchInterval: isStaff ? 10_000 : 30_000,
    refetchOnWindowFocus: true,
  });

  const items = data?.items ?? [];
  const paid = data?.singleOrder?.status === "paid";

  return {
    order: data,
    items: items,
    paid: paid,
    isLoading: isLoading,
    error: error,
  };
};
