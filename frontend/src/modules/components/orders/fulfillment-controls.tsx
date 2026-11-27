"use client";

import { useState } from "react";
import { FulfillmentStatus } from "@/config/type-schemas";
import { useUpdateFulfillment } from "@/hooks/use-update-fulfillment";
import {
  FULFILLMENT_BACK,
  FULFILLMENT_LABELS,
  FULFILLMENT_NEXT,
} from "@/lib/order-status";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";

const FulfillmentControls = ({
  orderId,
  current,
}: {
  orderId: string;
  current: FulfillmentStatus;
}) => {
  const [trackingNumber, setTrackingNumber] = useState("");
  const update = useUpdateFulfillment(orderId);
  const next = FULFILLMENT_NEXT[current];
  const back = FULFILLMENT_BACK[current];

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-base">
          Despacho (solo personal) - {FULFILLMENT_LABELS[current]}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        {next.length === 0 && !back && (
          <p className="text-muted-foreground text-sm">
            Este pedido está cerrado. No hay más acciones.
          </p>
        )}
        {next.includes("processing") && (
          <Button
            disabled={update.isPending}
            onClick={() => update.mutate({ status: "processing" })}
          >
            Marcar en preparación
          </Button>
        )}
        {next.includes("shipped") && (
          <div className="flex items-center gap-2">
            <Input
              value={trackingNumber}
              onChange={(event) => {
                setTrackingNumber(event.target.value);
              }}
              placeholder="Número de seguimiento (opcional)"
              className="w-56"
            />
            <Button
              disabled={update.isPending}
              onClick={() => {
                const tracking = trackingNumber.trim();
                update.mutate({
                  status: "shipped",
                  trackingNumber: tracking === "" ? undefined : tracking,
                });
              }}
            >
              Marcar como enviado
            </Button>
          </div>
        )}
        {next.includes("delivered") && (
          <Button
            disabled={update.isPending}
            onClick={() => update.mutate({ status: "delivered" })}
          >
            Marcar como entregado
          </Button>
        )}
        {next.includes("cancelled") && (
          <AlertDialog>
            <AlertDialogTrigger
              render={
                <Button variant="destructive" disabled={update.isPending} />
              }
            >
              Cancel order
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Cancelar este pedido?</AlertDialogTitle>
                <AlertDialogDescription>
                  Los productos vuelven al inventario. Esto no reembolsa al
                  cliente. Emita el reembolso desde Polar (tarjeta) o por
                  transferencia (QR).
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Mantener pedido</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => update.mutate({ status: "cancelled" })}
                >
                  Cancelar pedido
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        {back && (
          <Button
            variant="ghost"
            disabled={update.isPending}
            onClick={() => update.mutate({ status: back })}
          >
            Deshacer: volver a {FULFILLMENT_LABELS[back]}
          </Button>
        )}
        {update.isPending && <Spinner />}
      </CardContent>
    </Card>
  );
};

export default FulfillmentControls;
