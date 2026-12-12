import type {
  DeliveryMethod,
  FulfillmentStatus,
  OrderDocumentKind,
  PaymentStatus,
} from "@/config/type-schemas";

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
  delivered: null,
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

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  local: "A domicilio",
  bus: "Por flota",
  pickup: "Recojo en tienda",
};

const LABELS_BY_METHOD: Partial<
  Record<DeliveryMethod, Partial<Record<FulfillmentStatus, string>>>
> = {
  local: { shipped: "En camino" },
  bus: { shipped: "Enviado por flota", delivered: "Recogido" },
  pickup: { shipped: "Listo para recoger", delivered: "Recogido" },
};

export const fulfillmentLabel = (
  status: FulfillmentStatus,
  method: DeliveryMethod = "local",
) => {
  return LABELS_BY_METHOD[method]?.[status] ?? FULFILLMENT_LABELS[status];
};

export const DOCUMENT_LABELS: Record<OrderDocumentKind, string> = {
  bus_receipt: "Comprobantede de la flota",
  delivery_proof: "Comprobante de entrega",
};

// mirrors the server: why the next step can't happen yet (null = ir can)
export const statusBlocker = (
  target: FulfillmentStatus,
  order: {
    shipMethod: DeliveryMethod;
    shipCourierName: string | null;
    trackingNumber: string | null;
  },
  documentKinds: OrderDocumentKind[],
) => {
  if (target === "shipped") {
    if (order.shipMethod === "local" && !order.shipCourierName) {
      return "Falta el nombre del mensajero. Guárdelo en «Datos de despacho».";
    }
    if (order.shipMethod === "bus") {
      if (!order.trackingNumber) {
        return "Falta el número de guía. ";
      }
      if (!documentKinds.includes("bus_receipt")) {
        return "Falta la foto del comprobante de la flota.";
      }
    }
  }
  if (
    target === "delivered" &&
    order.shipMethod === "local" &&
    !documentKinds.includes("delivery_proof")
  ) {
    return "Falta la foto del comprobante de entrega.";
  }
  return null;
};
