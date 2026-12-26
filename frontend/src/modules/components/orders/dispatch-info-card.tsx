// eslint-disable @next/next/no-img-element

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IOrder, IOrderDocument } from "@/config/type-schemas";
import { DOCUMENT_LABELS } from "@/lib/order-status";
import { formatPrice } from "@/lib/utils";
import { PackageCheckIcon } from "lucide-react";
import Image from "next/image";

const isWebUrl = (value: string) => /^https?:\/\//i.test(value);

const DispatchInfoCard = ({
  order,
  documents,
}: {
  order: Omit<IOrder, "previewItems">;
  documents: IOrderDocument[];
}) => {
  const hasInfo =
    order.shipCourierName ||
    order.shipTrackingUrl ||
    order.trackingNumber ||
    order.shipFeeQuoteCents !== null ||
    documents.length > 0;
  if (!hasInfo) return null;

  const method = order.shipMethod;
  const phone = order.shipCourierPhone?.replace(/[^\d+]/g, "");

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <PackageCheckIcon className="text-primary size-5" />
          <span>Seguimiento del envío</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 text-sm">
        {method === "local" && order.shipCourierName && (
          <p>
            <span className="font-medium">Mensajero:</span>{" "}
            {order.shipCourierName}
            {phone && (
              <>
                {" "}
                <a href={`tel:${phone}`} className="text-primary underline">
                  {order.shipCourierPhone}
                </a>
              </>
            )}
          </p>
        )}
        {method === "local" &&
          order.shipTrackingUrl &&
          isWebUrl(order.shipTrackingUrl) && (
            <p>
              <a
                href={order.shipTrackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                Abrir seguimiento
              </a>
            </p>
          )}
        {method === "bus" && order.trackingNumber && (
          <p>
            <span className="font-medium">Número de guía:</span>{" "}
            {order.trackingNumber}
          </p>
        )}
        {order.shipFeeQuoteCents !== null && (
          <p className="text-muted-foreground">
            {method === "bus" ? "Flete estimado" : "Costo estimado del envío"}:{" "}
            {formatPrice(order.shipFeeQuoteCents, order.currency)}.{" "}
            {method === "bus"
              ? "Se paga en la terminal al recoger"
              : "Se paga directamente al mensajero"}
          </p>
        )}
        {documents.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-2">
            {documents.map((doc) => {
              return (
                <figure key={doc.id} className="space-y-1">
                  {doc.url ? (
                    <a href={doc.url} target="_blank" rel="noopener noreferrer">
                      <Image
                        src={doc.url}
                        alt={DOCUMENT_LABELS[doc.kind]}
                        width={500}
                        height={500}
                        loading="lazy"
                        className="object-covere size-28 rounded-md border"
                      />
                    </a>
                  ) : (
                    <div className="text-muted-foreground flex size-28 items-center justify-center rounded-md border text-xs">
                      No disponible
                    </div>
                  )}
                  <figcaption className="text-muted-foreground max-w-28 text-xs">
                    {DOCUMENT_LABELS[doc.kind]}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DispatchInfoCard;
