import { ICartItemHydrated } from "@/types/cart";
export type CartIssue = "soldOut" | "overStock";

export const cartItemIssue = (item: ICartItemHydrated): CartIssue | null => {
  if (item.stock <= 0) return "soldOut";
  if (item.quantity > item.stock) return "overStock";
  return null;
};

export const cartHasIssues = (items: ICartItemHydrated[]) => {
  return items.some((item) => {
    return cartItemIssue(item) !== null;
  });
};
