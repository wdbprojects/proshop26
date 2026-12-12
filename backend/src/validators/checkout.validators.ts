import z from "zod";
import {
  coordsIssue,
  coordsTogether,
  hasWayToFind,
  shippingAddressSchema,
  shippingShape,
  wayToFindIssue,
} from "./shipping.validators";

const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s-]{7,20}$/, "Ingrese un número de teléfono válido");

const fullName = z
  .string()
  .trim()
  .min(2, "El nombre completo es obligatorio")
  .max(100);

const localDelivery = z
  .object({ ...shippingShape, method: z.literal("local") })
  .refine(coordsTogether, coordsIssue)
  .refine(hasWayToFind, wayToFindIssue);

const busDelivery = z.object({
  method: z.literal("bus"),
  fullName,
  phone,
  destinationId: z.uuid({ message: "Seleccione un destino" }),
  receiverName: z
    .string()
    .trim()
    .min(2, "Ingrese el nombre de quien recogerá el pedido")
    .max(100),
  receiverCi: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z-]{5,15}$/, "Ingrese un número de documento válido"),
});

const pickupDelivery = z.object({
  method: z.literal("pickup"),
  fullName,
  phone,
});

export const deliverySchema = z.discriminatedUnion("method", [
  localDelivery,
  busDelivery,
  pickupDelivery,
]);
export type DeliveryInput = z.infer<typeof deliverySchema>;

export const checkoutBodySchema = z.object({
  shippingAddress: deliverySchema,
});
