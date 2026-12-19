"use client";

import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { IOrder } from "@/config/type-schemas";
import { paymentLabel } from "@/lib/order-status";
import { cn, formatOrderWhen, formatPrice } from "@/lib/utils";
import FulfillmentBadge from "@/modules/components/orders/fulfillment-badge";
import OrderPreview from "@/modules/components/orders/order-preview";

const PAYMENT_STYLE: Record<string, string> = {
  paid: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  pending: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  failed: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
};

const OrderItem = ({ order, summary }: { order: IOrder; summary: string }) => {
  const paymentStatus =
    paymentLabel(order.status) === "paid"
      ? "default"
      : order.status === "pending"
        ? "secondary"
        : order.status === "failed"
          ? "destructive"
          : "outline";

  return (
    <li>
      <Card className="group hover:border-primary/45 border border-transparent p-0 transition hover:shadow-md">
        <Link
          href={routes.orderItem(order.id)}
          className="flex flex-col gap-3 rounded-md p-3 sm:flex-row sm:items-center sm:gap-5"
        >
          {/* PREVIEW + DETAILS */}
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-5">
            <OrderPreview previewItems={order.previewItems} />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground font-mono text-xs sm:text-sm">
                  {order.id.slice(0, 8)}
                </span>
                <Badge
                  variant="outline"
                  className={cn(PAYMENT_STYLE[order.status])}
                >
                  {paymentLabel(order.status)}
                </Badge>
                {order.status === "paid" && (
                  <FulfillmentBadge
                    status={order.fulfillmentStatus}
                    method={order.shipMethod}
                  />
                )}
              </div>
              <p className="text-muted-foreground text-sm">
                {formatOrderWhen(order.createdAt)}
              </p>
              <p className="text-muted-foreground/60 text-sm font-medium">
                {summary}
              </p>
            </div>
          </div>
          {/* TOTAL: its own line on phones, right column from sm up */}
          <div className="flex items-center justify-between gap-3 border-t pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
            <div className="sm:text-right">
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Total
              </p>
              <p className="text-foreground text-lg font-bold tabular-nums sm:text-xl">
                {formatPrice(order.totalCents, order.currency)}
              </p>
            </div>
            <ChevronRightIcon
              className="text-muted-foreground group-hover:text-primary size-5 shrink-0 transition group-hover:translate-x-0.5"
              aria-hidden
            />
          </div>
        </Link>
      </Card>
    </li>
  );
};

export default OrderItem;
