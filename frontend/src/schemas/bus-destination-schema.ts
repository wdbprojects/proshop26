import { IAdminBusDestination } from "@/config/type-schemas";
import { z } from "zod";

export const busDestinationFormSchema = z.object({
  carrier: z.string().trim().min(2, { message: "Ingrese la empresa" }).max(80),
  department: z.string().min(1, { message: "Seleccione un departamento" }),
  city: z.string().trim().min(2, { message: "Ingrese a la ciudad" }).max(80),
  terminal: z
    .string()
    .trim()
    .min(3, { message: "Ingrese la terminal" })
    .max(160),
  notes: z.string().trim().max(300, { message: "Máximo 300 caracteres" }),
  active: z.boolean(),
});
export type BusDestinationFormValues = z.infer<typeof busDestinationFormSchema>;

export const emptyBusDestination: BusDestinationFormValues = {
  carrier: "",
  department: "",
  city: "",
  terminal: "",
  notes: "",
  active: true,
};

export const toBusFormValues = (
  destination: IAdminBusDestination,
): BusDestinationFormValues => {
  return {
    carrier: destination.carrier,
    department: destination.department,
    city: destination.city,
    terminal: destination.terminal,
    notes: destination.notes ?? "",
    active: destination.active,
  };
};
