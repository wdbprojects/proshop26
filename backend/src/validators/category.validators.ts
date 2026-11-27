import z from "zod";

const categorySlugSchema = z
  .string()
  .trim()
  .min(2, "El slug debe ser al menos 2 caracteres")
  .max(80)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "El slug solo admite minúsculas, números y guiones",
  );

export const categoryCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80),
  slug: categorySlugSchema,
  description: z.string().trim().max(300).default(""),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  active: z.boolean().default(true),
});

// no defaults on purpose: an omitted field means "leave it alone" (same reasoning as productUpdateSchema)
export const categoryUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  slug: categorySlugSchema.optional(),
  description: z.string().trim().max(300).optional(),
  displayOrder: z.number().int().min(0).max(9999).optional(),
  active: z.boolean().optional(),
});

export const categoryIdParamSchema = z.object({
  id: z.uuid({ message: "Categoría no válida" }),
});
