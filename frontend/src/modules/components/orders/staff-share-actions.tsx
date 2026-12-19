"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { IOrder, IOrderItem } from "@/config/type-schemas";
import { useDeliveryOptions } from "@/hooks/use-delivery-optons";
import {
  coordinationMessage,
  courierMessage,
  customerMessage,
  openWhatsApp,
} from "@/lib/whatsapp";
import { MessageCircleIcon, PrinterIcon } from "lucide-react";

const StaffShareActions = ({
  order,
  items,
}: {
  order: Omit<IOrder, "previewItems">;
  items: IOrderItem[];
}) => {
  const { data: options } = useDeliveryOptions();
  const itemCount = items.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  const outside =
    order.shipMethod === "local" &&
    order.shipDistanceKm !== null &&
    options !== undefined &&
    order.shipDistanceKm > options.local.radiusKm;
  const shipped = order.fulfillmentStatus === "shipped";

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-base">
          Imprimir y compartir (solo personal)
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          onClick={() => {
            return window.print();
          }}
        >
          <PrinterIcon />
          <span>Imprimir hoja de despacho</span>
        </Button>

        {order.shipMethod === "local" && (
          <Button
            variant="outline"
            onClick={() => {
              return openWhatsApp(
                order.shipCourierPhone,
                courierMessage(order, itemCount),
              );
            }}
          >
            <MessageCircleIcon />
            <span>WhatsApp al mensajero</span>
          </Button>
        )}

        {shipped && (
          <Button
            variant="outline"
            onClick={() => {
              return openWhatsApp(
                order.shipPhone,
                customerMessage(
                  order,
                  `${window.location.origin}${routes.orderItem(order.id)}`,
                  options?.pickup ?? null,
                ),
              );
            }}
          >
            <MessageCircleIcon />
            <span>WhatsApp al cliente</span>
          </Button>
        )}

        {outside && order.shipDistanceKm !== null && (
          <Button
            variant="outline"
            onClick={() => {
              return openWhatsApp(
                order.shipPhone,
                coordinationMessage(order, order.shipDistanceKm as number),
              );
            }}
          >
            <MessageCircleIcon />
            <span>WhatsApp: coordinar la entrega</span>
          </Button>
        )}

        <p className="text-muted-foreground w-full text-xs">
          WhatsApp se abre con el mensaje listo. Si el teléfono no es un celular
          boliviano o no está guardado, WhatsApp le pedirá elegir el contacto.
        </p>
      </CardContent>
    </Card>
  );
};

export default StaffShareActions;
