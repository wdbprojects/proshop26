"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IOrder } from "@/config/type-schemas";
import { useDeliveryOptions } from "@/hooks/use-delivery-optons";
import { useUser } from "@/hooks/use-session";
import { DELIVERY_METHOD_LABELS } from "@/lib/order-status";
import {
  BusIcon,
  MapPinIcon,
  NavigationIcon,
  Ship,
  StoreIcon,
} from "lucide-react";
import LocationMap from "../address/location-map";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { addressLine } from "@/lib/address-line";

const ICONS = { local: MapPinIcon, bus: BusIcon, pickup: StoreIcon };

const DeliveryCard = ({ order }: { order: Omit<IOrder, "previewItems"> }) => {
  const { data: options } = useDeliveryOptions();
  const { user } = useUser();
  const isStaff = user?.role === "support" || user?.role === "admin";

  // orders created before delivery data existed have none
  if (!order.shipFullName) return null;

  const Icon = ICONS[order.shipMethod];
  const hasLocation =
    order.shipLatitude !== null && order.shipLongitude !== null;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${order.shipLatitude},${order.shipLongitude}`;
  const outsideArea =
    order.shipMethod === "local" &&
    order.shipDistanceKm !== null &&
    options !== undefined &&
    order.shipDistanceKm > options.local.radiusKm;

  const twoColumns = order.shipMethod === "local" && hasLocation;

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="text-primary size-5" />
          <span>Entrega</span>
          <Badge variant="secondary">
            {DELIVERY_METHOD_LABELS[order.shipMethod]}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm">
        <div
          className={cn(twoColumns && "md:grid md:grid-cols-2 md:gap-6")}
          /* LEFT: who and where */
        >
          <div className="space-y-1">
            <p className="text-foreground font-semibold">
              {order.shipFullName}
            </p>
            <p>{order.shipPhone}</p>

            {order.shipMethod === "local" && (
              <>
                <p>
                  {addressLine([
                    order.shipStreet,
                    order.shipZone,
                    order.shipLocality,
                    order.shipCity,
                  ])}
                </p>
                {order.shipReference && (
                  <p className="text-muted-foreground italic">
                    &ldquo;{order.shipReference}&rdquo;
                  </p>
                )}
                {outsideArea && order.shipDistanceKm !== null && (
                  <p
                    role="status"
                    className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                  >
                    {isStaff
                      ? `Fuera de la zona de entrega (a ${order.shipDistanceKm} km del centro). Coordine la entrega con el cliente.`
                      : `Su ubicación está a unos ${Math.round(order.shipDistanceKm)} de nuestra zona de entrega habitual. Nos comunicaremos con Ud. para coordinar la entrega.`}
                  </p>
                )}
              </>
            )}

            {order.shipMethod === "bus" && (
              <>
                <p>
                  <span className="font-medium">Destino: </span>{" "}
                  {order.shipLocality} ({order.shipCity})
                </p>
                <p>
                  <span className="font-medium">Empresa:</span>{" "}
                  {order.shipBusCarrier}
                </p>
                <p>
                  <span className="font-medium">Recoge:</span>{" "}
                  {order.shipReceiverName} (CI {order.shipReceiverCi})
                </p>
                <p className="text-muted-foreground pt-2 text-xs">
                  El flete se paga en la terminal al recoger el pedido. Quien
                  recoja debe presentar su documento de identidad.
                </p>
              </>
            )}

            {order.shipMethod === "pickup" && (
              <>
                {options?.pickup && (
                  <>
                    <p>
                      <span className="font-medium">Dirección:</span>{" "}
                      {options.pickup.address}
                    </p>
                    <p>
                      <span className="font-medium"></span>{" "}
                      {options.pickup.days} {options.pickup.hours}
                    </p>
                  </>
                )}
                <p>
                  <span>Horario:</span> Presente su número de pedido y su
                  documento de identidad.
                </p>
              </>
            )}
          </div>

          {/* RIGHT: the map fills the column, the button sits under it */}
          {twoColumns && (
            <div className="mt-3 flex flex-col md:mt-0">
              <LocationMap
                latitude={order.shipLatitude}
                longitude={order.shipLongitude}
                readOnly
                shape="wide"
                className="md:h-auto md:min-h-56 md:flex-1"
              />
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "mt-2 flex w-fit items-center gap-2",
                )}
              >
                <NavigationIcon className="size-3.5" />
                <span>Abrir en Google Maps</span>
              </a>
            </div>
          )}
        </div>

        {order.shipMethod === "local" && (
          <p className="text-muted-foreground pt-3 text-xs">
            El costo de envío se paga directamente al mensajero al recibir el
            pedido.
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default DeliveryCard;
