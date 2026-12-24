import { DeliveryMethod } from "@/config/type-schemas";

type RecipientFields = {
  shipMethod: DeliveryMethod;
  shipFullName: string | null;
  shipReceiverName: string | null;
};

// for bus orders the person at the terminal is the receiver; otherwise it is the contact on the order
export const recipientName = (order: RecipientFields) => {
  if (order.shipMethod === "bus" && order.shipReceiverName) {
    return order.shipReceiverName;
  }
  return order.shipFullName ?? "";
};

export const sameName = (a: string, b: string) => {
  return a.trim().toLocaleLowerCase() === b.trim().toLowerCase();
};
