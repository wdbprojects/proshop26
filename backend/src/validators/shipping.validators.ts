import z from "zod";
import { LOCAL_DEPARTMENT, LOCAL_LOCALITIES } from "../config/delivery";

export const shippingShape = {
  fullName: z
    .string()
    .trim()
    .min(2, "El nombre completo es obligatorio")
    .max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,20}$/, "Ingrese un número de teléfono válido"),
  city: z.literal(LOCAL_DEPARTMENT, {
    message: "La entrega a domicilio solo está disponible en La Paz y El Alto",
  }),
  locality: z.enum(LOCAL_LOCALITIES, { message: "Seleccione la ciudad" }),
  zone: z.string().trim().max(120).default(""),
  street: z.string().trim().max(160).default(""),
  reference: z.string().trim().max(300).default(""),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
};

type Reachable = {
  latitude: number | null;
  longitude: number | null;
  street: string;
  reference: string;
};

export const coordsTogether = (a: Reachable) => {
  return (a.latitude === null) === (a.longitude === null);
};

export const coordsIssue = {
  message: "La latitud y la longitud deben enviarse juntas",
  path: ["latitude"],
};

export const hasWayToFind = (a: Reachable) => {
  return a.latitude !== null || a.reference !== "" || a.street !== "";
};

export const wayToFindIssue = {
  message: "Comparta su ubicación o describa cómo encontrarle",
  path: ["reference"],
};

export const shippingAddressSchema = z
  .object(shippingShape)
  .refine(coordsTogether, coordsIssue)
  .refine(hasWayToFind, wayToFindIssue);
