import z from "zod";

export const addCartItemsSchema = z.object({
  productId: z.string().uuid({ message: "Producto no válido" }),
  quantity: z
    .number()
    .int()
    .positive({ message: "La cantidad debe ser al menos 1" }),
});
export type AddCartItemInput = z.infer<typeof addCartItemsSchema>;

export const updateCartItemsSchema = z.object({
  cartItemId: z.string().uuid({ message: "Artículo no válido" }),
  quantity: z
    .number()
    .int()
    .nonnegative({ message: "La cantidad debe ser cero o más" }),
});
export type UpdateCartItemInput = z.infer<typeof updateCartItemsSchema>;
