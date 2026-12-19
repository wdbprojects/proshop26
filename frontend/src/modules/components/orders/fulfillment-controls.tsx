"use client";

import { useState } from "react";
import { useUser } from "@/hooks/use-session";
import { useUpdateFulfillment } from "@/hooks/use-update-fulfillment";
import {
  DeliveryMethod,
  FulfillmentStatus,
  IOrder,
  IOrderDocument,
} from "@/config/type-schemas";
import {
  FULFILLMENT_BACK,
  FULFILLMENT_NEXT,
  fulfillmentLabel,
  statusBlocker,
} from "@/lib/order-status";

import ConfirmDialog from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Action = { status: FulfillmentStatus; undo: boolean };

type Copy = {
  title: string;
  description: string;
  confirm: string;
  destructive?: boolean;
  cancel?: string;
};

const describeAction = (
  { status, undo }: Action,
  method: DeliveryMethod,
): Copy => {
  const label = fulfillmentLabel(status, method);

  if (undo) {
    return {
      title: `¿Revertir a «${label}»?`,
      description:
        "Se borra la fecha registrada de ese paso. Los datos de despacho y las fotos se conservan. Solo un administrador puede hacerlo.",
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
        title: `¿Marcar el pedido como «${label}»?`,
        description:
          method === "local"
            ? "Se enviará un correo al cliente con los datos del mensajero."
            : method === "bus"
              ? "Se enviará un correo al cliente con la empresa, la terminal y el número de guía"
              : "Se enviará un correo al cliente avisando que puede recoger su pedido.",
        confirm: `Marcar «${label}»`,
      };
    case "delivered":
      return {
        title: `¿Marcar el pedido como «${label}»?`,
        description:
          "Esta acción no se puede deshacer, ni siquiera por un administrador. Las devoluciones se gestionan por el chat de soporte.",
        confirm: `Marcar «${label}»`,
        destructive: true,
      };
    case "cancelled":
      return {
        title: "¿Cancelar este pedido?",
        description:
          "Los productos vuelven al inventario. No se reembolsa automáticamente: emita el reembolso desde Polar (tarjeta) o por transferencia (QR)",
        confirm: "Cancelar pedido",
        destructive: true,
        cancel: "Mantener pedido",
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
  order,
  documents,
}: {
  order: Omit<IOrder, "previewItems">;
  documents: IOrderDocument[];
}) => {
  const { user } = useUser();
  const isAdmin = user?.role === "admin";
  const [pending, setPending] = useState<Action | null>(null);
  const update = useUpdateFulfillment(order.id);

  const current = order.fulfillmentStatus;
  const method = order.shipMethod;
  const next = FULFILLMENT_NEXT[current];
  const backTarget = FULFILLMENT_BACK[current];
  const back = isAdmin ? backTarget : null;
  const kinds = documents.map((doc) => {
    return doc.kind;
  });
  const shipBlocker = statusBlocker("shipped", order, kinds);
  const deliverBlocker = statusBlocker("delivered", order, kinds);
  const copy = pending ? describeAction(pending, method) : null;

  const closedMessage =
    current === "delivered"
      ? "Este pedido fue entregado y ya no admite cambios de estado. Para una devolución atienda al cliente por el chat de soporte (el proceso de reembolso aún no está disponible)"
      : current === "cancelled"
        ? "Este pedido fue cancelado. No hay más acciones"
        : null;

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-base">
          Despacho (solo personal) - {fulfillmentLabel(current, method)}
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
          <Button
            disabled={shipBlocker !== null}
            onClick={() => {
              setPending({ status: "shipped", undo: false });
            }}
          >
            Marcar «{fulfillmentLabel("shipped", method)}»
          </Button>
        )}

        {next.includes("delivered") && (
          <Button
            disabled={deliverBlocker !== null}
            onClick={() => setPending({ status: "delivered", undo: false })}
          >
            Marcar «{fulfillmentLabel("delivered", method)}»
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
            Deshacer: volver a {fulfillmentLabel(back, method)}
          </Button>
        )}

        {next.includes("shipped") && shipBlocker && (
          <p className="w-full text-xs text-amber-700 dark:text-amber-300">
            {shipBlocker}
          </p>
        )}

        {next.includes("delivered") && deliverBlocker && (
          <p className="w-full text-xs text-amber-700 dark:text-amber-300">
            {deliverBlocker}
          </p>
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
        onConfirm={() => {
          if (!pending) return;
          update.mutate(
            { status: pending.status, expectedStatus: current },
            {
              onSuccess: () => setPending(null),
              // on a conflict the screen refreshes underneath, so the dialog closes and shows the real state
              onError: () => setPending(null),
            },
          );
        }}
      />
    </Card>
  );
};

export default FulfillmentControls;
