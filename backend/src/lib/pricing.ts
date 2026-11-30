// Keep in sync with frontend/src/config/store.ts
export const ONLINE_DISCOUNT_PERCENT = 10;

// products.priceCents is the LIST price (phone / cash on delivery). Anyone pauying online (QR or card) pays this.
export const onlinePriceCents = (
  listCents: number,
  override?: number | null,
) => {
  const percent = override ?? ONLINE_DISCOUNT_PERCENT;
  return Math.round((listCents * (100 - percent)) / 100);
};
