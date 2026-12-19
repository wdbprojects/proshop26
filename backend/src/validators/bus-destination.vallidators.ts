import z from "zod";
import { DEPARTMENTS } from "../lib/departments";

const carrier = z.string().trim().min(2, "Ingrese la empresa").max(80);
const department = z.enum(DEPARTMENTS, {
  message: "Seleccione un departamento",
});
const city = z.string().trim().min(2, "Ingrese la ciudad").max(80);
const terminal = z.string().trim().min(3, "Ingrese la terminal").max(160);
const notes = z.string().trim().max(300);

export const busDestinationCreateSchema = z.object({
  carrier,
  department,
  city,
  terminal,
  notes: notes.default(""),
  active: z.boolean().default(true),
});

// omitted field = leave it alone
export const busDestinationUpdateSchema = z.object({
  carrier: carrier.optional(),
  department: department.optional(),
  city: city.optional(),
  terminal: terminal.optional(),
  notes: notes.optional(),
  active: z.boolean().optional(),
});

export const busDestinationIdSchema = z.object({
  id: z.uuid({ message: "Destino no válido" }),
});
