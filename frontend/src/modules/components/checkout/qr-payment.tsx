"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { routes } from "@/config/routes";
import { CART_QUERY_KEY } from "@/hooks/use-cart-query";
import { useQrStatus } from "@/hooks/use-qr-status";
import { cn, formatPrice } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  ClockIcon,
  DownloadIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

// ms left until `expiresAt`, updated every second
const useCountdown = (expiresAt: string | null) => {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!expiresAt) return;
    const target = new Date(expiresAt).getTime();
    const tick = () => setRemaining(Math.max(0, target - Date.now()));
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [expiresAt]);

  return remaining;
};

const formatClock = (ms: number) => {
  const total = Math.ceil(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

const QrPayment = ({
  qrId,
  onRestart,
}: {
  qrId: string;
  onRestart: () => void;
}) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQrStatus(qrId);
  const remaining = useCountdown(
    data?.status === "pending" ? data.expiresAt : null,
  );

  // "" = paid but the order id wasn't resolved yet; null = not paid
  const paidOrderId = data?.status === "paid" ? (data.orderId ?? "") : null;

  useEffect(() => {
    if (paidOrderId === null) return;
    queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    router.replace(paidOrderId ? routes.orderItem(paidOrderId) : routes.orders);
  }, [paidOrderId, queryClient, router]);

  const shell = (children: ReactNode) => {
    return (
      <Card className="mx-auto w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
          {children}
        </CardContent>
      </Card>
    );
  };
  if (isLoading) {
    return shell(<Spinner className="text-primary size-10" />);
  }
  if (isError || !data) {
    return shell(
      <>
        <TriangleAlertIcon className="text-destructive size-10" />
        <h1 className="text-xl font-bold">No pudimos cargar este pago</h1>
        <p className="text-muted-foreground text-sm">
          Si ya pagó, su pedido aparecerá en la lista de pedidos. No vuelva a
          pagar.
        </p>
        <Button onClick={onRestart}>Volver al pago</Button>
      </>,
    );
  }
  if (data.status === "paid") {
    return shell(
      <>
        <CheckCircle2 className="size-12 text-green-600" />
        <h1 className="text-xl font-bold">Pago recibido</h1>
        <p className="text-muted-foreground text-sm">
          LLevándole a su pedido...
        </p>
      </>,
    );
  }
  if (data.status === "expired") {
    return shell(
      <>
        <ClockIcon className="text-muted-foreground size-10" />
        <h1 className="text-xl font-bold">Este QR venció</h1>
        <p className="text-muted-foreground text-sm">
          No se cobró nada. Genere un nuevo QR e intente de nuevo.
        </p>
        <Button onClick={onRestart}>Generar un nuevo QR</Button>
      </>,
    );
  }
  if (data.status === "error") {
    return shell(
      <>
        <TriangleAlertIcon className="size-10 text-amber-500" />
        <h1 className="text-xl font-bold">Necesitamos revisar este pago</h1>
        <p className="text-muted-foreground text-sm">
          No pudimos confirmarlo automáticamente. Si ya pagó, no vuelva a pagar:
          comuníquese con soporte e indique la referencia{" "}
          <span className="font-mono">{qrId}</span>
        </p>
        <Button variant="outline" onClick={onRestart}>
          Volver al pago
        </Button>
      </>,
    );
  }

  // pending
  const src = data.qrImage
    ? data.qrImage.startsWith("data:")
      ? data.qrImage
      : `data:image/png;base64,${data.qrImage}`
    : null;

  return shell(
    <>
      <h1 className="text-xl font-bold">Pagar con QR</h1>
      <p className="text-3xl font-semibold tabular-nums">
        {formatPrice(data.totalCents, data.currency)}
      </p>

      {src ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt="Código QR de pago"
            className="size-64 rounded-xl bg-white p-3"
          />
          <a
            href={src}
            download="pago-qr.png"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "flex items-center gap-2",
            )}
          >
            <DownloadIcon className="size-4" />
            <span>Guardar imagen del QR</span>
          </a>
        </>
      ) : (
        <Spinner className="text-primary size-10" />
      )}

      <ol className="text-muted-foreground list-inside list-decimal space-y-1 text-left text-sm">
        <li>Abra la app de su banco y elija &lsquo;Pagar con QR&rsquo;</li>
        <li>
          Escanee este código, o suba la imagen guardada si está en su celular.
        </li>
        <li>Confirme el monto. Esta página se actualiza sola.</li>
      </ol>

      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        <Spinner className="size-4" />
        <span>
          Esperando su pago{" "}
          {remaining !== null && ` - vence en ${formatClock(remaining)}`}
        </span>
      </div>
      <Button variant="ghost" size="sm" onClick={onRestart}>
        Volver al pago
      </Button>
    </>,
  );
};

export default QrPayment;
