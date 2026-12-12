"use client";

import { Badge } from "@/components/ui/badge";
import { IManagedOrder } from "@/config/type-schemas";
import { useDeliveryOptions } from "@/hooks/use-delivery-optons";
import { DELIVERY_METHOD_LABELS } from "@/lib/order-status";

const DeliveryCell = ({ order }: { order: IManagedOrder }) => {
  const { data } = useDeliveryOptions();
  const outside =
    order.shipMethod === "local" &&
    order.shipMethod !== null &&
    data !== undefined &&
    order.shipDistanceKm! > data.local.radiusKm;

  return (
    <div>
      <div className="text-sm">{DELIVERY_METHOD_LABELS[order.shipMethod]}</div>
      <div className="text-muted-foreground text-xs">
        {order.shipLocality ?? order.shipCity ?? "-"}
      </div>
      {outside && (
        <Badge
          variant="outline"
          className="mt-1 border-amber-300 bg-amber-50 text-[10px] text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
        >
          Fuera de zona
        </Badge>
      )}
    </div>
  );
};

export default DeliveryCell;
