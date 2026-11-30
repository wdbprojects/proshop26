import { ONLINE_DISCOUNT_PERCENT } from "@/config/store";

export const onlinePriceCents = (
  listCents: number,
  override?: number | null,
) => {
  const percent = override ?? ONLINE_DISCOUNT_PERCENT;
  return Math.round((listCents * (100 - percent)) / 100);
};
