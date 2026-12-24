"use client";

import { Badge } from "@/components/ui/badge";
import { routes } from "@/config/routes";
import { IManagedOrder, PaymentStatus } from "@/config/type-schemas";
import { cn, formatOrderWhen, formatPrice } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import FulfillmentBadge from "@/modules/components/orders/fulfillment-badge";
import { buttonVariants } from "@/components/ui/button";
import OrderQuickAction from "@/modules/components/orders/order-quick-action";
import DeliveryCell from "@/modules/components/orders/delivery-cell";
import { paymentLabel } from "@/lib/order-status";
import { recipientName, sameName } from "@/lib/order-people";

const paymentVariant = (status: PaymentStatus) => {
  return status === "paid"
    ? "success"
    : status === "pending"
      ? "secondary"
      : "destructive";
};

export const orderColumns: ColumnDef<IManagedOrder>[] = [
  {
    accessorKey: "id",
    header: "Pedido",
    cell: ({ row }) => {
      return (
        <Link
          href={routes.orderItem(row.original.id)}
          className="font-mono text-xs hover:underline"
        >
          {row.original.id.slice(0, 8)}
        </Link>
      );
    },
  },
  {
    id: "customer",
    header: "Cliente",
    cell: ({ row }) => {
      return (
        <div>
          <div className="font-medium">{row.original.customerName}</div>
          <div className="text-muted-foreground text-xs">
            {row.original.customerEmail}
          </div>
        </div>
      );
    },
  },
  {
    id: "delivery",
    header: "Entrega",
    cell: ({ row }) => {
      const order = row.original;
      const recipient = recipientName(order);
      return (
        <div>
          <DeliveryCell order={order} />
          {recipient && !sameName(recipient, order.customerName) && (
            <div className="text-muted-foreground mt-0.5 text-xs">
              Recibe: {recipient}
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "totalCents",
    header: () => {
      return <div className="text-right">Total</div>;
    },
    cell: ({ row }) => {
      return (
        <div className="text-right font-medium tabular-nums">
          {formatPrice(row.original.totalCents, row.original.currency)}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: () => {
      return <div className="text-center">Pago</div>;
    },
    cell: ({ row }) => {
      return (
        <div className="flex w-full items-center justify-center">
          <Badge
            className="capitalize"
            variant={paymentVariant(row.original.status)}
          >
            {paymentLabel(row.original.status)}
          </Badge>
        </div>
      );
    },
  },
  {
    accessorKey: "fulfillmentStatus",
    header: "Despacho",
    cell: ({ row }) => {
      return row.original.status === "paid" ? (
        <FulfillmentBadge status={row.original.fulfillmentStatus} />
      ) : (
        <span className="text-muted-foreground">-</span>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Fecha",
    cell: ({ row }) => {
      return (
        <span className="text-muted-foreground text-xs">
          {formatOrderWhen(row.original.createdAt)}
        </span>
      );
    },
  },
  {
    id: "open",
    header: "Acciones",
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-end gap-2">
          <OrderQuickAction order={row.original} />
          <Link
            href={routes.orderItem(row.original.id)}
            className={cn(buttonVariants({ size: "xs", variant: "outline" }))}
          >
            Abrir pedido
          </Link>
        </div>
      );
    },
  },
];
