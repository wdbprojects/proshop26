"use client";

import { toast } from "@/components/ui/toast";
import { OrderDocumentKind } from "@/config/type-schemas";
import { API_BASE, apiFetch } from "@/lib/api";
import { compressImage } from "@/lib/compress-image";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type DispatchPayload = {
  courierName?: string;
  courierPhone?: string;
  trackingUrl?: string;
  trackingNumber?: string;
  feeQuoteCents?: number | null;
};

const useRefresh = (orderId: string) => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["order", orderId] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  };
};

const onError = (err: Error) => {
  toast.add({
    type: "error",
    title: "Error",
    description: err.message || "Algo salió mal",
  });
};

export const useSaveDispatch = (orderId: string) => {
  const refresh = useRefresh(orderId);
  return useMutation({
    mutationFn: (payload: DispatchPayload) => {
      return apiFetch(`/api/orders/${orderId}/dispatch`, {
        method: "PATCH",
        body: payload,
      });
    },
    onSuccess: () => {
      refresh();
      toast.add({ type: "success", title: "Datos de despacho guardados" });
    },
    onError,
  });
};

export const useUploadDocument = (orderId: string) => {
  const refresh = useRefresh(orderId);
  return useMutation({
    mutationFn: async ({
      kind,
      file,
    }: {
      kind: OrderDocumentKind;
      file: File;
    }) => {
      const blob = await compressImage(file);
      const response = await fetch(
        `${API_BASE}/api/orders/${orderId}/documents?kind=${kind}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": blob.type },
          body: blob,
        },
      );
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "No se pudo subir la foto",
        );
      }
    },
    onSuccess: () => {
      refresh();
      toast.add({ type: "success", title: "Foto subida" });
    },
    onError,
  });
};

export const useDeleteDocument = (orderId: string) => {
  const refresh = useRefresh(orderId);
  return useMutation({
    mutationFn: (documentId: string) => {
      return apiFetch(`/api/orders/${orderId}/documents/${documentId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      refresh();
      toast.add({ type: "success", title: "Foto eliminada" });
    },
    onError,
  });
};
