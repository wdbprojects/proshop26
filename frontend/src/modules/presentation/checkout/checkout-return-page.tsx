"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { CheckCircle2Icon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import CenteredPage from "@/components/shared/centered-page";
import { CART_QUERY_KEY } from "@/hooks/use-cart-query";

const CheckoutReturnPage = () => {
  const params = useSearchParams();
  const checkoutId = params.get("checkout_id");

  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  }, [queryClient]);

  return (
    <CenteredPage className="flex w-full items-center justify-center">
      <Card className="mx-auto max-w-lg min-w-sm px-0 py-6">
        <CardContent className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="flex h-13 w-13 items-center justify-center rounded-full bg-lime-700/30">
            <CheckCircle2Icon className="size-9 text-lime-300/90" aria-hidden />
          </div>
          <h1 className="text-foreground text-2xl font-bold">
            Gracias por su compra
          </h1>
          <p className="text-muted-foreground leading-normal">
            Su pedido se crea cuando se confirma el pago. Ábralo desde su lista
            de pedidos para usar el{" "}
            <strong className="text-foreground">chat de soporte</strong>{" "}
            (aparecerá como <strong className="text-foreground">pagado</strong>
            ). Le enviaremos invitaciones de video llamada cuando sea necesario.
          </p>
          {checkoutId ? (
            <p className="text-muted-foreground/50 mt-2 font-mono text-xs">
              Referencia: {checkoutId}
            </p>
          ) : null}
          <Link
            href={routes.orders}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "mt-2",
            )}
          >
            Ver pedidos
          </Link>
        </CardContent>
      </Card>
    </CenteredPage>
  );
};

export default CheckoutReturnPage;
