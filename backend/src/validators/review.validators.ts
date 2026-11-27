import z from "zod";

export const reviewParamsSchema = z.object({
  productId: z.uuid({ message: "Producto no válido" }),
});

export const upsertReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
});
