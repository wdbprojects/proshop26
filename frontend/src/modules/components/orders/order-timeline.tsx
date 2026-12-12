import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IOrder, IOrderEvent } from "@/config/type-schemas";
import { fulfillmentLabel } from "@/lib/order-status";
import { formatOrderWhen } from "@/lib/utils";
import { HistoryIcon } from "lucide-react";

const OrderTimeline = ({
  order,
  events,
}: {
  order: Omit<IOrder, "previewItems">;
  events: IOrderEvent[];
}) => {
  const items = [
    {
      id: "paid",
      label: "Pago confirmado",
      at: order.createdAt,
      actor: null as string | null,
      note: null as string | null,
    },
    ...events.map((event) => {
      return {
        id: event.id,
        label:
          event.type === "status" && event.toStatus
            ? fulfillmentLabel(event.toStatus, order.shipMethod)
            : (event.note ?? "Actualización"),
        at: event.createdAt,
        actor: event.actorName,
        note: event.type === "status" ? event.note : null,
      };
    }),
  ];

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <HistoryIcon className="text-primary size-5" />
          <span>Historial del pedido</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="border-border ml-2 space-y-4 border-l pl-5">
          {items.map((item) => {
            return (
              <li key={item.id} className="relative">
                <span className="bg-primary absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full" />
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-muted-foreground text-xs">
                  {formatOrderWhen(item.at)}
                  {item.actor ? ` · ${item.actor}` : ""}
                  {item.note ? ` · ${item.note}` : ""}
                </p>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
};

export default OrderTimeline;
