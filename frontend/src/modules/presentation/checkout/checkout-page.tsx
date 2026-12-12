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
import {
  ShippingAddressValues,
  toShippingPayload,
} from "@/schemas/address-schemas";
import { LockIcon, QrCodeIcon, TruckIcon } from "lucide-react";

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

const FEE_NOTE: Record<DeliveryMethod, string> = {
  local: "El envío se paga al mensajero al recibir el pedido.",
  bus: "El flete se paga en la terminal al recoger.",
  pickup: "Recoger en tienda no tiene costo.",
};

const CheckoutPage = () => {
  const router = useRouter();
  const qrId = useSearchParams().get("qr");
  const { data, isLoading, isError } = useCartQuery();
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
      <CenteredPage className="border border-red-400">
        <EmptyCart />
      </CenteredPage>
    );
  }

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
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Forma de entrega</CardTitle>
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
            <CardContent className="space-y-6">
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

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Resumen del pedido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ul className="space-y-2">
              {items.map((item) => {
                return (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span className="line-clamp-2">
                      {item.quantity} x {item.name}
                    </span>
                    <span className="tabular-nums">
                      {formatPrice(
                        item.priceCents * item.quantity,
                        item.currency,
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            <hr />
            <div className="flex justify-between text-base font-semibold">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {formatPrice(
                  data?.cart.itemsPriceCents ?? 0,
                  items[0]?.currency,
                )}
              </span>
            </div>
            <p className="text-muted-foreground text-xs">
              {FEE_NOTE[delivery]}
            </p>
            <Button
              size="lg"
              className="w-full"
              disabled={busy || !method || needsLocality}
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
                  <span>Continúe al pago con tarjeta</span>
                </>
              )}
            </Button>
            <p>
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
