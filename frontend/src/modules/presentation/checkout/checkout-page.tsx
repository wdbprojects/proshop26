"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCartQuery } from "@/hooks/use-cart-query";
import { useAddresses } from "@/hooks/use-addresses";
import { useCheckoutMethods } from "@/hooks/use-checkout-method";
import { useCheckout, useQrCheckout } from "@/hooks/use-checkout";
import { DeliveryMethod, PaymentMethod } from "@/config/type-schemas";

import { routes } from "@/config/routes";
import ErrorCard from "@/components/shared/error-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import EmptyCart from "@/modules/components/cart/empty-cart";
import SavedAddressPicker from "@/modules/components/checkout/saved-address-picker";
import ShippingForm from "@/modules/components/checkout/shipping-form";
import { toShippingPayload } from "@/schemas/address-schemas";
import { ChevronDownIcon, LockIcon, QrCodeIcon, TruckIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import QrPayment from "@/modules/components/checkout/qr-payment";
import PaymentMethodPicker from "@/modules/components/checkout/payment-method-picker";
import PageSpinner from "@/components/shared/page-spinner";
import CenteredPage from "@/components/shared/centered-page";
import { useDeliveryOptions } from "@/hooks/use-delivery-optons";
import { DeliveryPayload } from "@/schemas/delivery-schemas";
import DeliveryMethodPicker from "@/modules/components/checkout/delivery-method-picker";
import Link from "next/link";
import BusForm from "@/modules/components/checkout/bus-form";
import PickupForm from "@/modules/components/checkout/pickup-form";
import SummaryItem from "@/modules/components/cart/summary-item";
import SummaryTotals from "@/modules/components/cart/summary-totals";
import { cartSavingsCents } from "@/lib/cart-savings";
import { cartHasIssues } from "@/lib/cart-issues";

const FEE_NOTE: Record<DeliveryMethod, string> = {
  local: "El envío se paga al mensajero al recibir el pedido.",
  bus: "El flete se paga en la terminal al recoger.",
  pickup: "Recoger en tienda no tiene costo.",
};

const CheckoutPage = () => {
  const router = useRouter();
  const qrId = useSearchParams().get("qr");
  const { data, isLoading, isError } = useCartQuery({ poll: true });
  const { data: addressData, isLoading: loadingAddresses } = useAddresses();
  const { data: methods, isLoading: loadingMethods } = useCheckoutMethods();
  const { data: options, isLoading: loadingOptions } = useDeliveryOptions();
  const cardCheckout = useCheckout();
  const qrCheckout = useQrCheckout();
  // null = the customer hasn't chosen yet, so we fall back to the default
  const [choice, setChoice] = useState<string | null>(null);
  const [methodChoice, setMethodChoice] = useState<PaymentMethod | null>(null);
  const [deliveryChoice, setDeliveryChoice] = useState<DeliveryMethod | null>(
    null,
  );

  // once a QR exists, this page is just the QR screen (the cart empties when it is paid)
  if (qrId) {
    return (
      <CenteredPage>
        <QrPayment
          qrId={qrId}
          onRestart={() => router.replace(routes.checkout)}
        />
      </CenteredPage>
    );
  }

  if (isLoading || loadingAddresses || loadingMethods || loadingOptions) {
    return <PageSpinner />;
  }

  if (isError || !options) {
    return <ErrorCard />;
  }

  const items = data?.cart.items ?? [];
  if (items.length === 0) {
    return (
      <CenteredPage>
        <EmptyCart />
      </CenteredPage>
    );
  }

  const itemCount = items.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);
  const savingsCents = cartSavingsCents(items);
  const subtotalCents = data?.cart.itemsPriceCents ?? 0;
  const currency = items[0]?.currency ?? "bob";
  const hasStockIssues = cartHasIssues(items);

  // delivery methods
  const deliveryAvailable: DeliveryMethod[] = ["local"];
  if (options.bus.destinations.length > 0) deliveryAvailable.push("bus");
  if (options.pickup) deliveryAvailable.push("pickup");
  const delivery: DeliveryMethod =
    deliveryChoice && deliveryAvailable.includes(deliveryChoice)
      ? deliveryChoice
      : "local";

  // saved door-to-door addresses (the list arrives default first)
  const saved = addressData?.addresses ?? [];
  const maxAddresses = addressData?.maxAddresses ?? 4;
  // the list arrives default first
  const validChoice =
    choice !== null &&
    (choice === "new" ||
      saved.some((address) => {
        return address.id === choice;
      }));
  const selectedId = validChoice ? choice : (saved[0]?.id ?? "new");
  const selectedAddress = saved.find((address) => {
    return address.id === selectedId;
  });

  const savedAddress =
    delivery === "local"
      ? saved.find((address) => address.id === selectedId)
      : undefined;
  const needsLocality = savedAddress !== undefined && !savedAddress.locality;

  // payment methods
  const available: PaymentMethod[] = [];
  if (methods?.qr) available.push("qr");
  if (methods?.card) available.push("card");
  const method =
    methodChoice && available.includes(methodChoice)
      ? methodChoice
      : (available[0] ?? null);

  // after a card checkout succeeds the browser is navigating to Polar: keep the button locked until it leaves
  const busy =
    qrCheckout.isPending || cardCheckout.isPending || cardCheckout.isSuccess;

  if (hasStockIssues) return;

  const startPayment = (payload: DeliveryPayload, save: boolean) => {
    if (method === "qr") {
      qrCheckout.mutate(
        { delivery: payload, save: save },
        {
          onSuccess: (qr) => {
            router.replace(`${routes.checkout}?qr=${qr.qrId}`);
          },
        },
      );
    } else if (method === "card") {
      cardCheckout.mutate({ delivery: payload, save: save });
    }
  };

  const submitProps = savedAddress
    ? {
        type: "button" as const,
        onClick: () =>
          startPayment(
            { method: "local", ...toShippingPayload(savedAddress) },
            false,
          ),
      }
    : { type: "submit" as const, form: "shipping-form" };

  return (
    <div className="space-y-8 p-4">
      <h1 className="text-foreground flex items-center gap-2 text-3xl font-semibold">
        <TruckIcon className="text-primary size-8" />
        <span>Finalizar compra</span>
      </h1>
      <details className="group bg-card rounded-2xl border lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <span className="group-open:hidden">
              Mostrar resumen del pedido
            </span>
            <span className="hidden group-open:inline">
              Ocultar resumen del pedido
            </span>
            <ChevronDownIcon
              className="size-4 transition-transform group-open:rotate-180"
              aria-hidden
            />
          </span>
          <span className="font-bold tabular-nums sm:text-base">
            {formatPrice(subtotalCents, currency)}
          </span>
        </summary>
        <ul className="space-y-4 border-t px-4 py-4">
          {items.map((item) => {
            return <SummaryItem key={item.id} item={item} />;
          })}
        </ul>
      </details>
      {hasStockIssues && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-700/40 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-300/40 dark:bg-amber-950 dark:text-amber-200"
        >
          <p className="font-medium">
            Algunos productos cambiaron de disponibilidad.
          </p>
          <p>
            Vuelva al carrito para ajustar las cantidades o quitarlos antes de
            pagar.
          </p>
          <Link
            href={routes.cart}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "mt-2",
            })}
          >
            Volver al carrito
          </Link>
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Método de pago</CardTitle>
            </CardHeader>
            <CardContent>
              <DeliveryMethodPicker
                options={options}
                available={deliveryAvailable}
                selected={delivery}
                onSelect={setDeliveryChoice}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                {delivery === "local"
                  ? "¿Dónde debemos entregar su pedido?"
                  : delivery === "bus"
                    ? "Datos del envío por flota"
                    : "Datos para el recojo"}
              </CardTitle>
            </CardHeader>
            <CardContent className="min-w-0 space-y-6">
              {delivery === "local" && (
                <>
                  {saved.length > 0 && (
                    <>
                      <SavedAddressPicker
                        addresses={saved}
                        selectedId={selectedId}
                        onSelect={setChoice}
                      />
                      {needsLocality && (
                        <p
                          role="status"
                          className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                        >
                          Esta dirección no indica la ciudad (La Paz o El Alto).
                          Edítela en{" "}
                          <Link href={routes.addresses} className="underline">
                            Direcciones
                          </Link>{" "}
                          o elija «Usar otra dirección».
                        </p>
                      )}
                      <div className="flex justify-end">
                        <Link
                          href={routes.addresses}
                          className={buttonVariants({
                            variant: "link",
                            size: "sm",
                          })}
                        >
                          Administrar direcciones guardadas
                        </Link>
                      </div>
                    </>
                  )}
                  {!savedAddress && (
                    <ShippingForm
                      canSave={saved.length < maxAddresses}
                      onSubmit={(values, save) =>
                        startPayment(
                          { method: "local", ...toShippingPayload(values) },
                          save,
                        )
                      }
                    />
                  )}
                </>
              )}
              {delivery === "bus" && (
                <BusForm
                  destinations={options.bus.destinations}
                  onSubmit={(values) =>
                    startPayment({ method: "bus", ...values }, false)
                  }
                />
              )}
              {delivery === "pickup" && options.pickup && (
                <PickupForm
                  pickup={options.pickup}
                  onSubmit={(values) =>
                    startPayment({ method: "pickup", ...values }, false)
                  }
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>Método de pago</CardHeader>
            <CardContent>
              {method && methods ? (
                <PaymentMethodPicker
                  methods={methods}
                  selected={method}
                  onSelect={setMethodChoice}
                />
              ) : (
                <p className="text-muted-foreground text-sm">
                  Los pagos no están disponibles por el momento. Inténtelo más
                  tarde.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="min-w-0 lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>Resumen del pedido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <ul className="hidden space-y-5 lg:block">
              {items.map((item) => {
                return <SummaryItem key={item.id} item={item} />;
              })}
            </ul>
            <hr className="hidden lg:block" />
            <SummaryTotals
              itemCount={itemCount}
              subtotalCents={subtotalCents}
              currency={currency}
              savingsCents={savingsCents}
            />
            <p className="text-muted-foreground text-xs">
              {FEE_NOTE[delivery]}
            </p>
            <Button
              size="lg"
              className="w-full"
              disabled={busy || !method || needsLocality || hasStockIssues}
              {...submitProps}
            >
              {busy ? (
                <>
                  <Spinner />
                  <span>
                    {method === "qr"
                      ? "Generando QR..."
                      : "Abriendo pago seguro..."}
                  </span>
                </>
              ) : method === "qr" ? (
                <>
                  <QrCodeIcon className="size-4" />
                  <span>Generar QR para pagar</span>
                </>
              ) : (
                <>
                  <LockIcon className="size-4" />
                  <span>Continuar al pago con tarjeta</span>
                </>
              )}
            </Button>
            <p className="text-muted-foreground text-xs">
              Al continuar, Ud. acepta los{" "}
              <Link href={routes.terms} target="_blank" className="underline">
                Términos y condiciones
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;
