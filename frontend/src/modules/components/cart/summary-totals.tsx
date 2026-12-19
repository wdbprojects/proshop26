import { formatPrice } from "@/lib/utils";

const SummaryTotals = ({
  itemCount,
  subtotalCents,
  currency,
  savingsCents = 0,
}: {
  itemCount: number;
  subtotalCents: number;
  currency: string;
  savingsCents?: number;
}) => {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-muted-foreground text-sm">
          Subtotal ({itemCount} {itemCount === 1 ? "artículo" : "artículos"})
        </span>
        <span className="text-foreground text-xl font-semibold tabular-nums">
          {formatPrice(subtotalCents, currency)}
        </span>
      </div>
      {savingsCents > 0 && (
        <p className="text-right text-xs font-medium text-green-700 dark:text-green-400">
          Ahorra {formatPrice(savingsCents, currency)} pagando en línea
        </p>
      )}
    </div>
  );
};

export default SummaryTotals;
