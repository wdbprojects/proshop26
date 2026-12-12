"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { QrCheckoutData } from "@/config/type-schemas";
import { DeliveryPayload } from "@/schemas/delivery-schemas";
import { ADDRESSES_QUERY_KEY } from "./use-addresses";

type CheckoutInput = { delivery: DeliveryPayload; save: boolean };

// only door to door addresses can be saved

const saveAddressQuietly = async (delivery: DeliveryPayload) => {
  if (delivery.method !== "local") return;
  const address: Record<string, unknown> = { ...delivery };
  delete address.method;
  try {
    await apiFetch("/api/addresses", {
      method: "POST",
      body: { ...address, label: "", isDefault: false },
    });
  } catch {
    // a convenience (limit reached, network...). The order must not depend on it.
  }
};

const onCheckoutError = (err: Error) => {
  toast.add({
    type: "error",
    title: "No se pudo iniciar el pago",
    description: err.message || "Inténtelo de nuevo",
  });
};

// card, via Polar
export const useCheckout = () => {
  return useMutation({
    mutationFn: async ({ delivery, save }: CheckoutInput) => {
      if (save) await saveAddressQuietly(delivery);
      return apiFetch<{ checkoutUrl: string }>("/api/checkout", {
        method: "POST",
        body: { shippingAddress: delivery },
      });
    },
    onSuccess: (data) => {
      // external Polar URL: a full navigation is the right tool
      window.location.assign(data.checkoutUrl);
    },
    onError: onCheckoutError,
  });
};

// QR, via the bank
export const useQrCheckout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ delivery, save }: CheckoutInput) => {
      if (save) await saveAddressQuietly(delivery);
      return apiFetch<QrCheckoutData>("/api/checkout/qr", {
        method: "POST",
        body: { shippingAddress: delivery },
      });
    },
    onSuccess: () => {
      // the address may have just been saved
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
    },
    onError: onCheckoutError,
  });
};
