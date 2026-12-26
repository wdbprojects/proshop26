"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { IOrder, IOrderItem } from "@/config/type-schemas";
import { useDeliveryOptions } from "@/hooks/use-delivery-optons";
import { formatOrderWhen, formatPrice } from "@/lib/utils";
import { createPortal } from "react-dom";
import { BRAND_NAME } from "@/config/brand";
import { DELIVERY_METHOD_LABELS } from "@/lib/order-status";
import { addressLine } from "@/lib/address-line";
import { recipientName, sameName } from "@/lib/order-people";

const Line = ({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) => {
  if (!value) return null;
  return (
    <p className="text-[13px] leading-snug">
      <span className="font-semibold">{label}</span> {value}
    </p>
  );
};

const DispatchSheet = ({
  order,
  items,
  customerName,
}: {
  order: Omit<IOrder, "previewItems">;
  items: IOrderItem[];
  customerName?: string | null;
}) => {
  const [mounted, setMounted] = useState(false);
  const { data: options } = useDeliveryOptions();

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!mounted) return null;

  const method = order.shipMethod;
  const mapsUrl =
    order.shipLatitude !== null && order.shipLongitude !== null
      ? `https://www.google.com/maps/search/?api=1&query=${order.shipLatitude},${order.shipLongitude}`
      : null;
  const address = addressLine([
    order.shipStreet,
    order.shipZone,
    order.shipLocality,
    order.shipCity,
  ]);

  const fee =
    order.shipFeeQuoteCents !== null
      ? formatPrice(order.shipFeeQuoteCents, order.currency)
      : null;
  const outside =
    method === "local" &&
    order.shipDistanceKm !== null &&
    options !== undefined &&
    order.shipDistanceKm > options.local.radiusKm;
  const payNote =
    method === "local"
      ? `PEDIDO PAGADO. No cobrar los productos. El costo del envío${fee ? `(cotizado: ${fee})` : ""} lo paga el cliente directamente al mensajero`
      : method === "bus"
        ? `PEDIDO PAGADO. El flete${fee ? ` (estimado ${fee})` : ""} se paga en la terminal al recoger.`
        : "PEDIDO PAGADO. Entregar contra la presentación del documento de identidad y del número de pedido.";

  return createPortal(
    <div className="print-sheet hidden bg-white p-8 text-black print:block">
      <div className="flex items-start justify-between border-b-2 border-black pb-3">
        <div>
          <p className="text-xl font-extrabold uppercase">{BRAND_NAME}</p>
          <p className="text-sm">Hoja de despacho</p>
        </div>
        <div className="text-right text-sm">
          <p className="text-lg font-bold">Pedido #{order.id.slice(0, 8)}</p>
          <p>{formatOrderWhen(order.createdAt)}</p>
        </div>
      </div>

      <div className="fled mt-4 items-start justify-between gap-6">
        <div className="space-y-1">
          <p className="text-sm font-bold uppercase">
            {DELIVERY_METHOD_LABELS[method]}
          </p>

          <Line label="Recibe" value={recipientName(order)} />
          <Line
            label="Pedido por"
            value={
              customerName && !sameName(customerName, recipientName(order))
                ? customerName
                : null
            }
          />

          <Line label="Teléfono" value={order.shipPhone} />

          {method === "local" && (
            <>
              <Line label="Dirección" value={address} />
              <Line label="Referencia" value={order.shipReference} />
              {outside && order.shipDistanceKm !== null && (
                <p className="text-[13px] font-bold">
                  FUERA DE ZONA: a {order.shipDistanceKm} km del centro.
                  Coordinar con el cliente.
                </p>
              )}
              <Line label="Mensajero" value={order.shipCourierName} />
              <Line label="Tel. mensajero" value={order.shipCourierPhone} />
            </>
          )}
          {method === "bus" && (
            <>
              <Line
                label="Destino"
                value={`${order.shipLocality ?? ""} (${order.shipCity ?? ""})`}
              />
              <Line label="Empresa" value={order.shipBusCarrier} />
              <Line label="Terminal" value={order.shipBusTerminal} />
              <Line label="Recoge" value={order.shipReceiverName} />
              <Line label="CI" value={order.shipReceiverCi} />
              <Line label="Número de guía" value={order.trackingNumber} />
            </>
          )}
        </div>
        {method === "local" && mapsUrl && (
          <div className="shrink-0 text-center">
            <QRCodeSVG value={mapsUrl} size={128} level="M" />
            <p className="mt-1 w-32 text-[10px] leading-tight">
              Escanee para abrir la ubicación en Google Maps
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 rounded border-2 border-black p-3 text-sm font-semibold">
        {payNote}
      </div>

      <div className="mt-4">
        <p className="text-sm font-bold uppercase">Contenido</p>
        <ul className="mt-1 space-y-1">
          {items.map((item) => {
            return (
              <li key={item.id} className="text-sm">
                {item.quantity} x {item.product.name}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-10 grid grid-cols-3 gap-6 text-xs">
        <div className="border-t border-black pt-1">
          Recibido por (nombre y CI)
        </div>
        <div className="border-t border-black pt-1">Firma</div>
        <div className="border-t border-black pt-1">Fecha y hora</div>
      </div>
    </div>,
    document.body,
  );
};

export default DispatchSheet;
