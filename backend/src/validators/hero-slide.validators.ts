import z from "zod";
import { getEnv } from "../config/env";

const ENV = getEnv();

const optionalText = (max: number) => {
  return z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .nullable()
    .default(null)
    .transform((value) => {
      return value || null;
    });
};

const optionalDate = z.iso
  .datetime({ offset: true, message: "Fecha no válida" })
  .nullable()
  .default(null)
  .transform((value) => {
    return value ? new Date(value) : null;
  });

export const heroSlideSchema = z
  .object({
    productId: z.uuid().nullable().default(null),
    categoryId: z.uuid().nullable().default(null),
    eyebrow: optionalText(40),
    title: z
      .string()
      .trim()
      .min(3, "El título debe tener al menos 3 caracteres")
      .max(50, "Máximo 50 caracteres"),
    subtitle: optionalText(160),
    ctaLabel: z
      .string()
      .trim()
      .min(2, "Ingrese el texto del botón")
      .max(50, "Máximo 50 caracteres"),
    imageUrl: z
      .url()
      .refine(
        (url) => {
          return url.startsWith(ENV.IMAGEKIT_URL_ENDPOINT);
        },
        { message: "La imagen debe estar en el servicio de la tienda" },
      )
      .nullable()
      .default(null),
    imageKitFileId: z.string().min(1).nullable().default(null),
    sortOrder: z.number().int().min(0).max(999).default(0),
    active: z.boolean().default(true),
    startsAt: optionalDate,
    endsAt: optionalDate,
  })
  .refine(
    (data) => {
      return (data.productId === null) !== (data.categoryId === null);
    },
    { message: "Elija un producto o una categoría", path: ["productId"] },
  )
  .refine(
    (data) => {
      return data.categoryId === null || data.imageUrl !== null;
    },
    {
      message: "Suba una imagen para el anuncio de una categoría",
      path: ["imageUrl"],
    },
  )
  .refine(
    (data) => {
      if (!data.startsAt || !data.endsAt) return true;
      return data.endsAt > data.startsAt;
    },
    {
      message: "La fecha final debe ser posterior a la inicial",
      path: ["endsAt"],
    },
  );

export type HeroSlideInput = z.infer<typeof heroSlideSchema>;

export const heroSlideIdSchema = z.object({
  id: z.uuid({ message: "Anuncio no válido" }),
});
