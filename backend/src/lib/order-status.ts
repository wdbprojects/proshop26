import type { FulfillmentStatus } from "../drizzle/schema";

/* Allowed moves only. Once shipped, an order can't be cancelled (it's physically gone), and delivered/cancelled are final.  */

// const TRANSITIONS: Record<FulfillmentStatus, FulfillmentStatus[]> = {
//   unfulfilled: ["processing", "cancelled"],
//   processing: ["shipped", "cancelled", "unfulfilled"],
//   shipped: ["delivered", "processing"],
//   delivered: ["shipped"],
//   cancelled: [],
// };

// export const canTransition = (
//   from: FulfillmentStatus,
//   to: FulfillmentStatus,
// ) => {
//   return TRANSITIONS[from].includes(to);
// };

// Forward moves. "delivered" and "cancelled" are final: a delivered order can only go through the (future) refund process
const FORWARD: Record<FulfillmentStatus, FulfillmentStatus[]> = {
  unfulfilled: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const BACKWARD: Record<FulfillmentStatus, FulfillmentStatus[]> = {
  unfulfilled: [],
  processing: ["unfulfilled"],
  shipped: ["processing"],
  delivered: [],
  cancelled: [],
};

export const canTransition = (
  from: FulfillmentStatus,
  to: FulfillmentStatus,
) => {
  return FORWARD[from].includes(to) || BACKWARD[from].includes(to);
};

export const isBackwardMove = (
  from: FulfillmentStatus,
  to: FulfillmentStatus,
) => {
  return BACKWARD[from].includes(to);
};

export const FULFILLMENT_LABELS: Record<FulfillmentStatus, string> = {
  unfulfilled: "Pedido recibido",
  processing: "En preparación",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};
