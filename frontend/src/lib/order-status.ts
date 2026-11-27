import type { FulfillmentStatus, PaymentStatus } from "@/config/type-schemas";

export const FULFILLMENT_LABELS: Record<FulfillmentStatus, string> = {
  unfulfilled: "Pedido recibido",
  processing: "En preparación",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

// Mirrors TRANSITIONS in backend/src/lib/order-status.ts. The backend is the real gate; this only decides which buttons to show.
export const FULFILLMENT_NEXT: Record<FulfillmentStatus, FulfillmentStatus[]> =
  {
    unfulfilled: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
  };

// one step back; mirrors the backend rules
export const FULFILLMENT_BACK: Record<
  FulfillmentStatus,
  FulfillmentStatus | null
> = {
  unfulfilled: null,
  processing: "unfulfilled",
  shipped: "processing",
  delivered: "shipped",
  cancelled: null,
};

export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  failed: "Fallido",
};

export const paymentLabel = (status: string) => {
  return PAYMENT_LABELS[status as PaymentStatus] ?? status;
};
