import { z } from "zod";
import type { ShippingAddressValues } from "@/schemas/address-schemas";

const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s-]{7,20}$/, {
    message: "Ingrese un número de teléfono válido",
  });

const fullName = z
  .string()
  .trim()
  .min(2, { message: "El nombre completo es obligatorio" })
  .max(100);

export const busFormSchema = z.object({
  fullName,
  phone,
  destinationId: z.string().min(1, { message: "Seleccione un destino" }),
  receiverName: z
    .string()
    .trim()
    .min(2, { message: "Ingrese el nombre de quien recogerá el pedido" })
    .max(100),
  receiverCi: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z-]{5,15}$/, {
      message: "Ingrese un número de documento válido",
    }),
});
export type BusFormValues = z.infer<typeof busFormSchema>;

export const pickupFormSchema = z.object({ fullName, phone });
export type PickupFormValues = z.infer<typeof pickupFormSchema>;

export type DeliveryPayload =
  | ({ method: "local" } & ShippingAddressValues)
  | ({ method: "bus" } & BusFormValues)
  | ({ method: "pickup" } & PickupFormValues);
