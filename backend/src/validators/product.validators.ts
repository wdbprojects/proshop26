import z from "zod";
import { getEnv } from "../config/env";
import { STORE_CURRENCY } from "../config/store";
import { richTextLength, sanitizeRichText } from "../lib/rich-text";

const ENV = getEnv();

const richText = z
  .string()
  .transform(sanitizeRichText)
  .refine((value) => {
    return (
      richTextLength(value) >= 10,
      { message: "La descripción completa debe tener al menos 10 caracteres. " }
    );
  });

/* Only accept image URLs actually hosted on this project's ImageKit endpoint - otherwise nothing stops a client pointing a product at an arbitrary (or malicious) URL. */
const imageKitUrl = z
  .string()
  .url()
  .refine(
    (url) => (
      url.startsWith(ENV.IMAGEKIT_URL_ENDPOINT),
      {
        message:
          "La imagen debe estar alojada en el servicio de imágenes de la tienda",
      }
    ),
  );

/* Matches what getProductBySlug/getAllProducts actually route on - catching a malformed slug here beats catching it as a 404 later */
const slugSchema = z
  .string()
  .min(3, "El slug debe tener al menos 3 caracteres")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "El slug solo admite minúsculas, números y guiones",
  );

const newProductImageSchema = z.object({
  url: imageKitUrl,
  imageKitFileId: z.string().min(1),
  alt: z.string().optional(),
});

/* Update only: an `id` present means "this is an existing product_images row - keep it, maybe reorder it.". No `id` means "this is a new upload, insert it.". Array order becomes the `order` column; index 0 becomes the primary image. */
const existingProductImageSchema = newProductImageSchema.extend({
  id: z.uuid().optional(),
});

export const productCreateSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  slug: slugSchema,
  categoryId: z.uuid({ message: "La categoría es obligatoria" }),
  brand: z.string().min(1).optional(),
  description: z
    .string()
    .min(10, { message: "La descripción debe tener al menos 10 caracteres" })
    .optional()
    .default(""),
  longDescription: richText,
  stock: z.coerce
    .number()
    .int()
    .nonnegative({
      message: "El inventario debe ser cero o un número entero positivo",
    })
    .default(0),
  priceCents: z.number().int().positive(),
  currency: z.literal(STORE_CURRENCY).default(STORE_CURRENCY),
  isFeatured: z.boolean().default(false),
  active: z.boolean().default(true),
  onlineDiscountPercent: z
    .number()
    .int()
    .min(0)
    .max(80)
    .nullable()
    .default(null),
  images: z
    .array(newProductImageSchema)
    .min(1, { message: "Se require al menos una imagen" }),
});
export type ProductCreateInput = z.infer<typeof productCreateSchema>;

/* Deliberately NOT productCreateSchema.partial() - several fields above have .default(...), and in a .partial() those defaults still fire on an absent key, so an update omitting `currency` would silently reset it to "bob". Defined from scratch instead, with no defaults, so an imitted field really means "leave it alone." */
export const productUpdateSchema = z.object({
  name: z.string().min(3).optional(),
  slug: slugSchema.optional(),
  categoryId: z.uuid({ message: "Categoría no válida" }).optional(),
  brand: z.string().min(1).optional(),
  description: z.string().min(10).optional(),
  longDescription: z.string().min(10).optional(),
  stock: z.coerce.number().int().nonnegative().optional(),
  priceCents: z.number().int().positive().optional(),
  currency: z.literal(STORE_CURRENCY).optional(),
  isFeatured: z.boolean().optional(),
  active: z.boolean().optional(),
  onlineDiscountPercent: z.number().int().min(0).max(80).nullable().optional(),
  images: z.array(existingProductImageSchema).min(1).optional(),
});
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;

export const productIdParamSchema = z.object({
  id: z.uuid({ message: "Producto no válido" }),
});
