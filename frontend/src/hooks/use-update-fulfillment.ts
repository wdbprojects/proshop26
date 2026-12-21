"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { FulfillmentStatus } from "@/config/type-schemas";
import { toast } from "@/components/ui/toast";

export const useUpdateFulfillment = (orderId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      status,
      expectedStatus,
    }: {
      status: FulfillmentStatus;
      expectedStatus: FulfillmentStatus;
    }) => {
      return apiFetch(`/api/orders/${orderId}/fulfillment`, {
        method: "PATCH",
        body: { status, expectedStatus },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.add({
        type: "success",
        title: "Pedido actualizado",
      });
    },
    onError: (err: Error) => {
      // a conflict means this screen is out of date: re-read the order right away
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.add({
        type: "error",
        title: "Error",
        description: err.message || "No se pudo actualizar el pedido",
      });
    },
  });
};
