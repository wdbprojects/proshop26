"use client";

import { useState } from "react";
import { useUser } from "@/hooks/use-session";
import { FulfillmentStatus } from "@/config/type-schemas";
import { useUpdateFulfillment } from "@/hooks/use-update-fulfillment";
import {
  FULFILLMENT_BACK,
  FULFILLMENT_LABELS,
  FULFILLMENT_NEXT,
} from "@/lib/order-status";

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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import ConfirmDialog from "@/components/shared/confirm-dialog";

type Action = { status: FulfillmentStatus; undo: boolean };

type Copy = {
  title: string;
  description: string;
  confirm: string;
  destructive?: boolean;
  cancel?: string;
};

const describeAction = ({ status, undo }: Action): Copy => {
  const label = FULFILLMENT_LABELS[status];
  if (undo) {
    return {
      title: `¿Revertir a «${label}»?`,
      description:
        status === "processing"
          ? "Se borrarán el número de seguimiento y la fecha de envío registrados. "
          : "El pedido vuelve al estado anterior. Solo un administrador puede hacerlo.",
      confirm: "Revertir",
      destructive: true,
    };
  }
  switch (status) {
    case "processing":
      return {
        title: "¿Marcar el pedido en preparación?",
        description: "El cliente verá el nuevo estado en su pedido",
        confirm: "Marcar en preparación",
      };
    case "shipped":
      return {
        title: "¿Marcar el pedido como enviado?",
        description:
          "Se enviará un correo al cliente con el número de seguimiento, si lo ingresó.",
        confirm: "Marcar como enviado",
      };
    case "delivered":
      return {
        title: "¿Marcar el pedido como entregado?",
        description:
          "Esta acción no se puede deshacer, ni siquiera por un administrador. Las devoluciones se gestionan por el chat de soporte.",
        confirm: "Marcar como entregado",
        destructive: true,
      };
    case "cancelled":
      return {
        title: "¿Cancelar este pedido?",
        description:
          "Los productos vuelven al inventario. No se reembolsa automáticamente: emita el reembolso desde Polar (tarjeta) o por transferencia (QR)",
        confirm: "Cancelar el pedido",
        destructive: true,
        cancel: "Mantener el pedido",
      };
    default:
      return {
        title: "¿Cambiar el estado?",
        description: "",
        confirm: "Confirmar",
      };
  }
};

const FulfillmentControls = ({
  orderId,
  current,
}: {
  orderId: string;
  current: FulfillmentStatus;
}) => {
  const { user } = useUser();
  const isAdmin = user?.role === "admin";
  const [trackingNumber, setTrackingNumber] = useState("");
  const [pending, setPending] = useState<Action | null>(null);
  const update = useUpdateFulfillment(orderId);

  const next = FULFILLMENT_NEXT[current];
  const backTarget = FULFILLMENT_BACK[current];
  const back = isAdmin ? backTarget : null;
  const copy = pending ? describeAction(pending) : null;

  const closedMessage =
    current === "delivered"
      ? "Este pedido fue entregado y ya no admite cambios de estado. para una devolución atienda al cliente por el chat de soporte (el proceso de reembolso aún no está disponible)"
      : current === "cancelled"
        ? "Este pedido fue cancelado. No hay más acciones"
        : null;

  const confirm = () => {
    if (!pending) return;
    const tracking = trackingNumber.trim();
    update.mutate(
      {
        status: pending.status,
        trackingNumber:
          pending.status === "shipped" && tracking ? tracking : undefined,
      },
      { onSuccess: () => setPending(null) },
    );
  };

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-base">
          Despacho (solo personal) - {FULFILLMENT_LABELS[current]}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        {closedMessage && (
          <p className="text-muted-foreground text-sm">{closedMessage}</p>
        )}
        {next.includes("processing") && (
          <Button
            onClick={() => setPending({ status: "processing", undo: false })}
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
              onClick={() => setPending({ status: "shipped", undo: false })}
            >
              Marcar como enviado
            </Button>
          </div>
        )}
        {next.includes("delivered") && (
          <Button
            onClick={() => setPending({ status: "delivered", undo: false })}
          >
            Marcar como entregado
          </Button>
        )}
        {next.includes("cancelled") && (
          <Button
            variant="destructive"
            onClick={() => setPending({ status: "cancelled", undo: false })}
          >
            Cancelar pedido
          </Button>
        )}

        {back && (
          <Button
            variant="ghost"
            onClick={() => setPending({ status: back, undo: true })}
          >
            Deshacer: volver a {FULFILLMENT_LABELS[back]}
          </Button>
        )}
        {!isAdmin && backTarget && (
          <p className="text-muted-foreground w-full text-xs">
            Solo un administrador puede revertir un estado
          </p>
        )}
      </CardContent>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        title={copy?.title ?? ""}
        description={copy?.description ?? ""}
        confirmLabel={copy?.confirm ?? "Confirmar"}
        cancelLabel={copy?.cancel}
        destructive={copy?.destructive}
        pending={update.isPending}
        onConfirm={confirm}
      />
    </Card>
  );
};

export default FulfillmentControls;
