"use client";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { useOrderDetails } from "@/hooks/use-order-details";
import { cn, formatOrderWhen, formatPrice } from "@/lib/utils";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/hooks/use-session";
import FulfillmentBadge from "@/modules/components/orders/fulfillment-badge";
import FulfillmentControls from "@/modules/components/orders/fulfillment-controls";
import { ripple } from "@/lib/ripple";
import DeliveryCard from "@/modules/components/orders/delivery-card";
import DispatchInfoCard from "@/modules/components/orders/dispatch-info-card";
import OrderTimeline from "@/modules/components/orders/order-timeline";
import StaffDispatchPanel from "@/modules/components/orders/staff-dispatch-panel";
import { paymentLabel } from "@/lib/order-status";
import StaffShareActions from "@/modules/components/orders/staff-share-actions";
import DispatchSheet from "@/modules/components/orders/dispatch-sheet";
import { recipientName } from "@/lib/order-people";

const OrderDetailsTop = ({ orderId }: { orderId: string }) => {
  const { order, isLoading, error } = useOrderDetails(orderId);

  const { user } = useUser();
  const isStaff = user?.role === "support" || user?.role === "admin";

  // handle loading and error states
  if (isLoading) return <div>Cargando...</div>;
  if (error) return <div>No se pudo cargar el pedido...</div>;
  if (!order?.singleOrder) return <div>Pedido no encontrado...</div>;

  const { singleOrder } = order;
  const documents = order.documents ?? [];

  const events = order.events ?? [];
  const recipient = recipientName(singleOrder);
  const recipientDetail =
    singleOrder.shipMethod === "bus" && singleOrder.shipReceiverCi
      ? `CI ${singleOrder.shipReceiverCi}`
      : singleOrder.shipPhone;

  return (
    <div>
      <Link
        href={routes.orders}
        onPointerDown={ripple}
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "flex max-w-fit items-center justify-center gap-2",
        )}
      >
        <ArrowLeftIcon className="size-4" />
        <span>Volver a pedidos</span>
      </Link>
      {/* FIRST PART - ORDER INFO */}
      <Card className="mt-4 gap-0 overflow-hidden p-0">
        <div className="from-primary/12 via-background to-card bg-linear-to-br px-4 py-4 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                Detalle del pedido
              </p>
              <h1 className="text-foreground mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                # {singleOrder.id?.slice(0, 8) || "N/A"}
              </h1>
              <p className="text-foreground/70 mt-1 text-sm">
                {singleOrder.createdAt
                  ? formatOrderWhen(singleOrder.createdAt, {
                      dateStyle: "full",
                    })
                  : "Fecha no disponible"}
              </p>

              {singleOrder.shippedAt && (
                <p className="text-foreground/70 mt-1 text-sm">
                  Enviado el{" "}
                  {formatOrderWhen(singleOrder.shippedAt, {
                    dateStyle: "medium",
                  })}
                </p>
              )}
              {singleOrder.deliveredAt && (
                <p className="text-foreground/70 mt-1 text-sm">
                  Entregado el{" "}
                  {formatOrderWhen(singleOrder.deliveredAt, {
                    dateStyle: "medium",
                  })}
                </p>
              )}

              {isStaff && order.customer && (
                <div className="mt-3 space-y-0.5 text-sm">
                  <p>
                    <span className="text-foreground/50">Cliente: </span>
                    <span className="font-medium">{order.customer.name}</span>
                    <span className="text-foreground/60">
                      {" "}
                      · {order.customer.email}
                    </span>
                  </p>
                  <p>
                    <span className="text-foreground/50">Recibe: </span>
                    <span className="font-medium">{recipient}</span>
                    <span className="text-foreground/60">
                      {" "}
                      · {recipientDetail}
                    </span>
                  </p>
                </div>
              )}

              <p className="text-foreground/45 mt-1 text-sm">
                {singleOrder.id}
              </p>
            </div>
            <div className="border-card/40 flex flex-col gap-3 border-t pt-4 lg:border-t-0 lg:pt-0 lg:text-right">
              <Badge
                className={cn(
                  "w-fit px-6 py-3 lg:ml-auto",
                  order.singleOrder.status === "paid"
                    ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
                    : order.singleOrder.status === "pending"
                      ? "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                      : order.singleOrder.status === "failed"
                        ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                        : "",
                )}
                variant="outline"
              >
                {paymentLabel(singleOrder.status)}
              </Badge>
              {singleOrder.status === "paid" && (
                <FulfillmentBadge
                  status={singleOrder.fulfillmentStatus}
                  method={singleOrder.shipMethod}
                  className="w-fit px-6 py-3 lg:ml-auto"
                />
              )}
              <div>
                <p className="text-foreground/50 text-xs font-medium tracking-wide uppercase">
                  Total del pedido
                </p>
                <p className="text-foreground text-xl font-semibold tabular-nums sm:text-2xl">
                  {formatPrice(singleOrder.totalCents, singleOrder.currency)}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="border-muted bg-background/5 border-t px-5 py-2">
          <p className="text-foreground/80 text-sm leading-relaxed">
            ¿Necesita ayuda con el envío o una devolución? Abra la pestaña{" "}
            <strong className="text-foreground">Chat de soporte</strong> después
            del pago.
          </p>
          <p>
            Los enlaces de videollamada se comparten en esa conversación; todos
            ingresan con el mismo enlace.
          </p>
        </div>
      </Card>
      {/* STAFF: what to do with this order, right under the header */}
      {isStaff && singleOrder.status === "paid" && (
        <>
          <FulfillmentControls order={singleOrder} documents={documents} />
          {singleOrder.fulfillmentStatus !== "cancelled" && (
            <>
              <StaffDispatchPanel
                key={singleOrder.updatedAt}
                order={singleOrder}
                documents={documents}
              />
              <StaffShareActions order={singleOrder} items={order.items} />
              <DispatchSheet
                order={singleOrder}
                items={order.items}
                customerName={order.customer?.name}
              />
            </>
          )}
        </>
      )}

      {/* DELIVERY, DISPATCH, TIMELINE */}
      <DeliveryCard order={singleOrder} />
      {!isStaff && (
        <DispatchInfoCard order={singleOrder} documents={documents} />
      )}
      <OrderTimeline order={singleOrder} events={events} />
    </div>
  );
};

export default OrderDetailsTop;
