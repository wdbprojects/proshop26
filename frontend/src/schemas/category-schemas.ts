import { z } from "zod";
import type { IAdminCategory } from "@/config/type-schemas";

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "El nombre debe tener al menos 2 caracteres" })
    .max(80, { message: "El nombre es demasiado largo" }),
  slug: z
    .string()
    .trim()
    .min(2, { message: "El slug debe tener al menos 2 caracteres" })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Solo minúsculas, números y guiones",
    }),
  description: z.string().trim().max(300, { message: "Máximo 300 caracteres" }),
  displayOrder: z
    .string()
    .regex(/^\d{1,4}$/, { message: "Ingrese un número entero de 0 a 9999" }),
  active: z.boolean(),
});
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const emptyCategory: CategoryFormValues = {
  name: "",
  slug: "",
  description: "",
  displayOrder: "0",
  active: true,
};

export const toCategoryFormValues = (
  category: IAdminCategory,
): CategoryFormValues => {
  return {
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    displayOrder: String(category.displayOrder),
    active: category.active,
  };
};
