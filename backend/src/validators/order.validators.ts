import z from "zod";

export const orderIdParamSchema = z.object({
  id: z.uuid({ message: "Pedido no válido" }),
});

export const updateFulfillmentSchema = z.object({
  status: z.enum([
    "unfulfilled",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
  expectedStatus: z.enum([
    "unfulfilled",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
});

export const manageOrdersQuerySchema = z.object({
  page: z.coerce.number().int().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  payment: z.enum(["pending", "paid", "failed"]).optional(),
  fulfillment: z
    .enum(["unfulfilled", "processing", "shipped", "delivered", "cancelled"])
    .optional(),
  q: z.string().trim().max(100).optional(),
});

export const listOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const normalizeUrl = (value: string): string | null => {
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value)
    ? value
    : `https://${value}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === "http" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
};

const blankToNull = (value: string) => {
  return value === "" ? null : value;
};

// omitted field = leave it alone; empty string = clear it
export const dispatchSchema = z.object({
  courierName: z.string().trim().max(100).transform(blankToNull).optional(),
  courierPhone: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\+?[\d\s-]{1,20}$/.test(value), {
      message: "Ingrese un teléfono válido",
    })
    .transform(blankToNull)
    .optional(),
  trackingUrl: z
    .string()
    .trim()
    .max(300, "El enlace es demasiado largo")
    .refine((value) => value === "" || normalizeUrl(value) !== null, {
      message: "Ingrese un enlace válido, por ejemplo https://...",
    })
    .transform((value) => (value === "" ? null : normalizeUrl(value)))
    .optional(),
  trackingNumber: z.string().trim().max(60).transform(blankToNull).optional(),
  feeQuoteCents: z.number().int().min(0).max(10_000_000).nullable().optional(),
});

export const documentQuerySchema = z.object({
  kind: z.enum(["bus_receipt", "delivery_proof"]),
});

export const documentParamsSchema = z.object({
  id: z.uuid({ message: "Pedido no válido" }),
  documentId: z.uuid({ message: "Foto no válida" }),
});
