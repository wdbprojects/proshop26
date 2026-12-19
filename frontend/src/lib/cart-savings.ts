import { ICartItemHydrated } from "@/types/cart";

// how much the customer saves on the the whole cart by paying online
export const cartSavingsCents = (items: ICartItemHydrated[]) => {
  return items.reduce((sum, item) => {
    return sum + (item.listPriceCents - item.priceCents) * item.quantity;
  }, 0);
};
