"use client";

import ConfirmDialog from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  IOrder,
  IOrderDocument,
  OrderDocumentKind,
} from "@/config/type-schemas";
import {
  useDeleteDocument,
  useSaveDispatch,
  useUploadDocument,
} from "@/hooks/use-order-dispatch";
import { DOCUMENT_LABELS } from "@/lib/order-status";
import { CopyIcon, ImagePlusIcon, Trash2Icon } from "lucide-react";
import { useRef, useState } from "react";

// "" = no quote, undefined = not a valid amount
const parseBs = (value: string): number | null | undefined => {
  const text = value.trim().replace(",", ".");
  if (text === "") return null;
  const number = Number(text);
  if (!Number.isFinite(number) || number < 0 || number > 100000)
    return undefined;
  return Math.round(number * 100);
};

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.add({ type: "success", title: "Copiado" });
  } catch {
    toast.add({ type: "error", title: "No se pudo copiar" });
  }
};

const CopyRow = ({ label, value }: { label: string; value: string }) => {
  return (
    <div className="flex items-center justify-between gap-2">
      <span>
        <span className="font-medium">{label}:</span> {value}
      </span>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label={`Copiar ${label}`}
        onClick={() => copyText(value)}
      >
        <CopyIcon />
      </Button>
    </div>
  );
};

const StaffDispatchPanel = ({
  order,
  documents,
}: {
  order: Omit<IOrder, "previewItems">;
  documents: IOrderDocument[];
}) => {
  const [deleting, setDeleting] = useState<IOrderDocument | null>(null);
  const method = order.shipMethod;
  const saveDispatch = useSaveDispatch(order.id);
  const upload = useUploadDocument(order.id);
  const remove = useDeleteDocument(order.id);
  const fileInput = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState({
    courierName: order.shipCourierName ?? "",
    courierPhone: order.shipCourierPhone ?? "",
    trackingUrl: order.shipTrackingUrl ?? "",
    trackingNumber: order.trackingNumber ?? "",
    fee:
      order.shipFeeQuoteCents === null
        ? ""
        : (order.shipFeeQuoteCents / 100).toFixed(2),
  });
  const set = (key: keyof typeof values, value: string) => {
    setValues((prev) => {
      return { ...prev, [key]: value };
    });
  };
  const fee = parseBs(values.fee);
  const dirty =
    values.courierName.trim() !== (order.shipCourierName ?? "") ||
    values.courierPhone.trim() !== (order.shipCourierPhone ?? "") ||
    values.trackingUrl.trim() !== (order.shipTrackingUrl ?? "") ||
    values.trackingNumber.trim() !== (order.trackingNumber ?? "") ||
    fee !== (order.shipFeeQuoteCents ?? null);

  const save = () => {
    if (fee === undefined) {
      toast.add({
        type: "error",
        title: "Monto no válido",
        description: "Escriba el monto en bolivianos, por ejemplo 25 o 25,50.",
      });
      return;
    }
    if (method === "local") {
      saveDispatch.mutate({
        courierName: values.courierName,
        courierPhone: values.courierPhone,
        trackingUrl: values.trackingUrl,
        feeQuoteCents: fee,
      });
    } else if (method === "bus") {
      saveDispatch.mutate({
        trackingNumber: values.trackingNumber,
        feeQuoteCents: fee,
      });
    }
  };

  const kind: OrderDocumentKind | null =
    method === "local"
      ? "delivery_proof"
      : method === "bus"
        ? "bus_receipt"
        : null;

  const photos = documents.filter((doc) => {
    return doc.kind === kind;
  });

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-base">
          Datos de despacho (solo personal)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {method === "pickup" && (
          <p className="text-muted-foreground text-sm">
            Recoger en tienda no necesita datos de despacho. Al marcar «Listo
            para recoger», se avisa al cliente por correo.
          </p>
        )}
        {method === "local" && (
          <>
            <p className="text-muted-foreground text-xs">
              Para marcar «En camino» ingrese el nombre del mensajero y
              guárdelo. El costo del envío lo paga el cliente directamente al
              mensajero.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field className="gap-2">
                <FieldLabel htmlFor="d-courier">
                  Mensajero o aplicación *
                </FieldLabel>
                <Input
                  id="d-courier"
                  value={values.courierName}
                  onChange={(event) => set("courierName", event.target.value)}
                  placeholder="Nombre, o Yango, etc"
                />
              </Field>
              <Field className="gap-2">
                <FieldLabel htmlFor="d-phone">
                  Teléfono del mensajero
                </FieldLabel>
                <Input
                  id="d-phone"
                  type="tel"
                  value={values.courierPhone}
                  onChange={(event) => set("courierPhone", event.target.value)}
                />
              </Field>
              <Field className="gap-2 sm:col-span-2">
                <FieldLabel htmlFor="d-url">
                  Enlace de seguimiento (opcional)
                </FieldLabel>
                <Input
                  id="d-url"
                  type="url"
                  value={values.trackingUrl}
                  onChange={(event) => set("trackingUrl", event.target.value)}
                  placeholder="https://..."
                />
              </Field>
              <Field className="gap-2">
                <FieldLabel htmlFor="d-fee">
                  Costo cotizado del envío (Bs, opcional)
                </FieldLabel>
                <Input
                  id="d-fee"
                  inputMode="decimal"
                  value={values.fee}
                  onChange={(event) => set("fee", event.target.value)}
                />
                <FieldDescription>
                  Solo informativo: se paga al mensajero
                </FieldDescription>
              </Field>
            </div>
          </>
        )}

        {method === "bus" && (
          <>
            <div className="bg-muted space-y-1 rounded-2xl px-3 py-2 text-sm">
              {order.shipBusCarrier && (
                <CopyRow label="Empresa" value={order.shipBusCarrier} />
              )}
              {order.shipBusTerminal && (
                <CopyRow label="Terminal" value={order.shipBusTerminal} />
              )}
              {order.shipReceiverName && (
                <CopyRow label="Recoge" value={order.shipReceiverName} />
              )}
              {order.shipReceiverCi && (
                <CopyRow label="CI" value={order.shipReceiverCi} />
              )}
            </div>
            <p className="text-muted-foreground text-xs">
              Para marcar «Enviado por flota» ingrese el número de guía,
              guárdelo y suba la foto del comprobante.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field className="gap-2">
                <FieldLabel htmlFor="d-guide">Número de guía *</FieldLabel>
                <Input
                  id="d-guide"
                  value={values.trackingNumber}
                  onChange={(event) =>
                    set("trackingNumber", event.target.value)
                  }
                />
              </Field>
              <Field className="gap-2">
                <FieldLabel htmlFor="d-fee-bus">
                  Flete estimado (Bs, opcional)
                </FieldLabel>
                <Input
                  id="d-fee-bus"
                  inputMode="decimal"
                  value={values.fee}
                  onChange={(event) => set("fee", event.target.value)}
                />
                <FieldDescription>
                  Lo paga el cliente en la terminal
                </FieldDescription>
              </Field>
            </div>
          </>
        )}

        {method !== "pickup" && (
          <div className="flex justify-end">
            <Button onClick={save} disabled={!dirty || saveDispatch.isPending}>
              {saveDispatch.isPending && <Spinner />}
              <span>Guardar datos</span>
            </Button>
          </div>
        )}

        {kind && (
          <div className="space-y-2 border-t pt-4">
            <p className="text-sm font-medium">{DOCUMENT_LABELS[kind]}</p>
            <p className="text-muted-foreground text-xs">
              {kind === "delivery_proof"
                ? "Obligatoria para marcar «Entregado»"
                : "Obligatoria para marcar «Enviado por flota». El cliente también la ve."}
            </p>
            <div className="flex flex-wrap gap-3">
              {photos.map((doc) => {
                return (
                  <div key={doc.id} className="relative">
                    {doc.url ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={doc.url}
                          alt={DOCUMENT_LABELS[doc.kind]}
                          loading="lazy"
                          className="size-24 rounded-md border object-cover"
                        />
                      </a>
                    ) : (
                      <div className="text-muted-foreground flex size-24 items-center justify-center rounded-md border text-center text-[10px]">
                        No se pudo cargar
                      </div>
                    )}

                    <Button
                      type="button"
                      size="icon-sm"
                      variant="destructive"
                      aria-label="Eliminar foto"
                      className="absolute -top-2 -right-2 size-6"
                      onClick={() => setDeleting(doc)}
                    >
                      <Trash2Icon className="size-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) upload.mutate({ kind: kind, file: file });
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={upload.isPending}
              onClick={() => fileInput.current?.click()}
            >
              {upload.isPending ? <Spinner /> : <ImagePlusIcon />}
              <span>{upload.isPending ? "Subiendo..." : "Subir foto"}</span>
            </Button>
          </div>
        )}
      </CardContent>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="¿Eliminar esta foto?"
        description="El cliente dejará de verla. Podrá subir otra."
        confirmLabel="Eliminar"
        destructive
        pending={remove.isPending}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </Card>
  );
};

export default StaffDispatchPanel;
