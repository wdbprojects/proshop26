import { z } from "zod";
import type { IHeroSlideAdmin } from "@/config/type-schemas";

export const heroSlideFormSchema = z
  .object({
    targetType: z.enum(["product", "category"]),
    productId: z.string(),
    productName: z.string(),
    categoryId: z.string(),
    eyebrow: z.string().trim().max(40, { message: "Máximo 40 caracteres" }),
    title: z
      .string()
      .trim()
      .min(3, { message: "El título debe tener al menos 3 caracteres" })
      .max(70, { message: "Máximo 70 caracteres" }),
    subtitle: z.string().trim().max(160, { message: "Máximo 160 caracteres" }),
    ctaLabel: z
      .string()
      .trim()
      .min(2, { message: "Ingrese el texto del botón" })
      .max(30, { message: "Máximo 30 caracteres" }),
    imageUrl: z.string(),
    imageKitFileId: z.string(),
    sortOrder: z
      .string()
      .regex(/^\d{1,3}$/, { message: "Un número de 0 a 99" }),
    active: z.boolean(),
    startsAt: z.string(),
    endsAt: z.string(),
  })
  .refine(
    (data) => {
      return data.targetType !== "product" || data.productId !== "";
    },
    { message: "Elija un producto", path: ["productId"] },
  )
  .refine(
    (data) => {
      return data.targetType !== "category" || data.categoryId !== "";
    },
    { message: "Elija una categoría", path: ["categoryId"] },
  )
  .refine(
    (data) => {
      return data.targetType !== "category" || data.imageUrl !== "";
    },
    { message: "Suba una imagen para la categoría", path: ["imageUrl"] },
  )
  .refine(
    (data) => {
      if (!data.startsAt || !data.endsAt) return true;
      return new Date(data.endsAt) > new Date(data.startsAt);
    },
    { message: "Debe ser posterior al inicio", path: ["endsAt"] },
  );
export type HeroSlideFormValues = z.infer<typeof heroSlideFormSchema>;

export type HeroSlidePayload = {
  productId: string | null;
  categoryId: string | null;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string;
  imageUrl: string | null;
  imageKitFileId: string | null;
  sortOrder: number;
  active: boolean;
  startsAt: string | null;
  endsAt: string | null;
};

// <input type="datetime-local" works in local time, the API in ISO>
const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const toIso = (local: string) => {
  return local ? new Date(local).toISOString() : null;
};

export const toSlideFormValues = (
  slide?: IHeroSlideAdmin,
): HeroSlideFormValues => {
  return {
    targetType: slide?.categoryId ? "category" : "product",
    productId: slide?.productId ?? "",
    productName: slide?.product?.name ?? "",
    categoryId: slide?.categoryId ?? "",
    eyebrow: slide?.eyebrow ?? "",
    title: slide?.title ?? "",
    subtitle: slide?.subtitle ?? "",
    ctaLabel: slide?.ctaLabel ?? "Ver oferta",
    imageUrl: slide?.imageUrl ?? "",
    imageKitFileId: slide?.imageKitFileId ?? "",
    sortOrder: String(slide?.sortOrder ?? 0),
    active: slide?.active ?? true,
    startsAt: toLocalInput(slide?.startsAt ?? null),
    endsAt: toLocalInput(slide?.endsAt ?? null),
  };
};

export const toSlidePayload = (
  values: HeroSlideFormValues,
): HeroSlidePayload => {
  const isProduct = values.targetType === "product";
  return {
    productId: isProduct ? values.productId : null,
    categoryId: isProduct ? null : values.categoryId,
    eyebrow: values.eyebrow || null,
    title: values.title,
    subtitle: values.subtitle || null,
    ctaLabel: values.ctaLabel,
    imageUrl: values.imageUrl || null,
    imageKitFileId: values.imageKitFileId || null,
    sortOrder: Number(values.sortOrder),
    active: values.active,
    startsAt: toIso(values.startsAt),
    endsAt: toIso(values.endsAt),
  };
};
