import { ONLINE_DISCOUNT_PERCENT } from "@/config/store";
import { onlinePriceCents } from "@/lib/pricing";
import { cn, formatPrice } from "@/lib/utils";

const PriceBlock = ({
  listCents,
  currency,
  discountPercent,
  large = false,
  note = false,
  className,
}: {
  listCents: number;
  currency: string;
  discountPercent?: number | null;
  large?: boolean;
  note?: boolean;
  className?: string;
}) => {
  const online = onlinePriceCents(listCents, discountPercent);
  const percent = discountPercent ?? ONLINE_DISCOUNT_PERCENT;
  const discounted = online < listCents;

  return (
    <div className={className}>
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span
          className={cn(
            "text-foreground font-bold tabular-nums",
            large ? "text-3xl md:text-4xl" : "text-lg",
          )}
        >
          {formatPrice(online, currency)}
        </span>
        {discounted && (
          <span
            title="Precio al pagar a la entrega del producto o productos"
            className={cn(
              "text-muted-foreground tabular-nums line-through",
              large ? "text-base" : "text-xs",
            )}
          >
            {formatPrice(listCents, currency)}
          </span>
        )}
      </div>
      {discounted && note && (
        <p className="mt-1 text-sm font-bold text-green-700 dark:text-green-400">
          Pague en linea y ahorre {formatPrice(listCents - online, currency)} (
          {percent}%).
          <span className="font-normal">
            Precio del producto con pago contra entrega:{" "}
            {formatPrice(listCents, currency)}
          </span>
        </p>
      )}
    </div>
  );
};

export default PriceBlock;
