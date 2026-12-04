"use client";

import { useState } from "react";
import ErrorCard from "@/components/shared/error-card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { IOrder } from "@/config/type-schemas";
import { useOrdersPage } from "@/hooks/use-orders-page";
import { cn, plural } from "@/lib/utils";
import OrderItem from "@/modules/components/orders/order-item";
import OrdersListSkeleton from "@/modules/components/orders/orders-list-skeleton";
import { PackageIcon } from "lucide-react";
import Link from "next/link";
import ManagedOrdersView from "./managed-orders-view";
import { useUser } from "@/hooks/use-session";
import { useCustomerOrders } from "@/hooks/use-customer-orders";
import PaginationControls from "@/modules/components/catalog/pagination-controls";

const CustomerOrders = () => {
  const { staff } = useOrdersPage();
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useCustomerOrders(page);
  const orders = data?.orders ?? [];

  if (isLoading) {
    return (
      <div className="p-4 text-left">
        <Skeleton className="mb-2 h-10 w-64 max-w-full" />
        <Skeleton className="mb-8 h-4 w-96 max-w-full" />
        <OrdersListSkeleton />
      </div>
    );
  }

  if (error) {
    return <ErrorCard />;
  }

  return (
    <div className="p-4 text-left">
      <h1 className="text-foreground mb-1 flex items-center gap-2 text-3xl font-bold">
        <PackageIcon className="text-primary size-8" />
        {staff ? "Pedidos" : "Sus pedidos"}
      </h1>
      <p className="text-muted-foreground mt-1 text-sm">
        {staff
          ? "Todos los pedidos de la tienda. Abra uno para usar el chat de soporte."
          : "Los pedidos pagados incluyen soporte: abra un pedido para usar el chat."}
      </p>
      {orders.length === 0 ? (
        <p className="text-muted-foreground mt-4">
          Aún no tiene pedidos.{" "}
          <Link
            href={routes.catalog}
            className={cn(buttonVariants({ size: "sm", variant: "link" }))}
          >
            Ir a la tienda
          </Link>
        </p>
      ) : (
        <>
          <ul className="mt-4 space-y-4">
            {orders.map((order: IOrder) => {
              const previewItems = order.previewItems ?? [];
              const totalUnits = previewItems.reduce((sum, row) => {
                return sum + row.quantity;
              }, 0);
              const lineCount = previewItems.length;
              const summary =
                lineCount === 0
                  ? "Sin artículos"
                  : lineCount === 1
                    ? `${totalUnits} ${totalUnits === 1 ? "artículo" : "artículos"}`
                    : `${plural(lineCount, "producto", "productos")} · ${plural(totalUnits, "artículo", "artículos")}`;
              return (
                <OrderItem order={order} key={order.id} summary={summary} />
              );
            })}
          </ul>
          <PaginationControls
            page={page}
            totalPages={data?.pagination.totalPages ?? 1}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
};

const OrdersPage = () => {
  const { user, isLoading } = useUser();
  if (isLoading) {
    return (
      <div className="p-4">
        <Skeleton className="mb-4 h-10 w-64 max-w-full" />
        <OrdersListSkeleton />
      </div>
    );
  }

  const isStaff = user?.role === "support" || user?.role === "admin";
  return isStaff ? <ManagedOrdersView /> : <CustomerOrders />;
};

export default OrdersPage;
