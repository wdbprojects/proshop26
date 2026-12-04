"use client";

import { OrdersResponse } from "@/config/type-schemas";
import { apiFetch } from "@/lib/api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useCustomerOrders = (page: number) => {
  return useQuery<OrdersResponse>({
    queryKey: ["orders", "mine", page],
    queryFn: () =>
      apiFetch<OrdersResponse>(`/api/orders?page=${page}&limit=6`, {
        method: "GET",
      }),
    placeholderData: keepPreviousData,
  });
};
