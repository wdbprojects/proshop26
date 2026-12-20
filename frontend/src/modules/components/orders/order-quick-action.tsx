"use client";

import { useState } from "react";
import { IManagedOrder } from "@/config/type-schemas";
import { useUpdateFulfillment } from "@/hooks/use-update-fulfillment";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/shared/confirm-dialog";

const OrderQuickAction = ({ order }: { order: IManagedOrder }) => {
  const update = useUpdateFulfillment(order.id);
  const [open, setOpen] = useState(false);

  if (order.status !== "paid" || order.fulfillmentStatus !== "unfulfilled") {
    return null;
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Preparar
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="¿Marcar el pedido en preparación?"
        description={`Pedido ${order.id.slice(0, 8)} de ${order.shipFullName ?? order.customerName}. El cliente verá el nuevo estado en su pedido.`}
        confirmLabel="Marcar en preparación"
        pending={update.isPending}
        onConfirm={() => {
          return update.mutate(
            {
              status: "processing",
              expectedStatus: "unfulfilled",
            },
            { onSuccess: () => setOpen(false) },
          );
        }}
      />
    </>
  );
};

export default OrderQuickAction;
