import { NextFunction, Request, Response } from "express";
import type { CartContext } from "../middlewares/resolve-cart";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { cart, cartItems, productImages, products } from "../drizzle/schema";
import { db } from "../drizzle/db";
import { ApiError } from "../lib/api-error";
import {
  addCartItemsSchema,
  updateCartItemsSchema,
} from "../validators/cart.validators";
import { ONLINE_DISCOUNT_PERCENT, onlinePriceCents } from "../lib/pricing";

import z from "zod";

// Find the cart request's identity, creating one if needed
/* Exported: checkout.controller.ts needs the exact same cart resolution logic cart endpoints use, so checkout always operates on the caller's real persisted cart rather than re-implemented this lookup. */
export const getOrCreateCart = async (cartContext: CartContext) => {
  const { userId, sessionCartId } = cartContext;
  const existing = userId
    ? await db.query.cart.findFirst({ where: eq(cart.userId, userId) })
    : sessionCartId
      ? await db.query.cart.findFirst({
          where: eq(cart.sessionCartId, sessionCartId),
        })
      : null;
  if (existing) return existing;
  const [created] = await db
    .insert(cart)
    .values({
      userId: userId ?? null,
      sessionCartId: userId ? null : sessionCartId,
    })
    .returning();
  return created;
};

// recompute cart.itemsPriceCents/totalPriceCents from current cart_item rows joined against products' CURRENT price --not the priceCentsAtAdd snapshot. This keeps the displayed cart total consistent with what checkout will actually charge; priceCentsAtAdd is only for showing the customer "price change since you added this"
const recalculateCartTotals = async (cartId: string) => {
  const rows = await db
    .select({
      quantity: cartItems.quantity,
      priceCents: products.priceCents,
      discount: products.onlineDiscountPercent,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.cartId, cartId));
  const itemsPriceCents = rows.reduce((sum, row) => {
    return sum + row.quantity * onlinePriceCents(row.priceCents, row.discount);
  }, 0);
  // shipping/tax belong to checkout, not the cart --left at 0 here
  const totalPriceCents = itemsPriceCents;
  await db
    .update(cart)
    .set({ itemsPriceCents, totalPriceCents })
    .where(eq(cart.id, cartId));
};

// shared shape returned by GET /api/cart and every mutation endpoint, so the frontend never needs a second request just to see the result of an add/update/remove
const getHydratedCart = async (cartId: string) => {
  const cartRow = await db.query.cart.findFirst({ where: eq(cart.id, cartId) });
  if (!cartRow) {
    throw new ApiError(404, "Carrito no encontrado");
  }

  /* Relational query instead of a manual .select()/.innerJoin() - lets us pull in each product's first image the same way product.controllers.ts already does, instead of a separate query per item. */

  const rows = await db.query.cartItems.findMany({
    where: eq(cartItems.cartId, cartId),
    orderBy: [desc(cartItems.createdAt), desc(cartItems.id)],
    with: {
      product: {
        with: {
          images: { orderBy: asc(productImages.order), limit: 1 },
        },
      },
    },
  });

  const items = rows.map((row) => {
    return {
      id: row.id,
      productId: row.productId,
      quantity: row.quantity,
      priceCentsAtAdd: onlinePriceCents(
        row.priceCentsAtAdd,
        row.product.onlineDiscountPercent,
      ),
      name: row.product.name,
      slug: row.product.slug,
      listPriceCents: row.product.priceCents,
      discountPercent:
        row.product.onlineDiscountPercent ?? ONLINE_DISCOUNT_PERCENT,
      priceCents: onlinePriceCents(
        row.product.priceCents,
        row.product.onlineDiscountPercent,
      ),
      currency: row.product.currency,
      stock: row.product.stock,
      image: row.product.images[0]?.url ?? null,
    };
  });

  const itemsPriceCents = items.reduce((sum, item) => {
    return sum + item.priceCents * item.quantity;
  }, 0);

  return {
    id: cartRow.id,
    itemsPriceCents: itemsPriceCents,
    totalPriceCents: itemsPriceCents,
    shippingPriceCents: cartRow.shippingPriceCents,
    taxPriceCents: cartRow.taxPriceCents,
    items: items,
  };
};

/* Cart rows shaped for checkout: current product price/stock/active state joined against each cart line, so checkout.controller.ts can build its order lines and validate stock form one query instead of re-querying products itself. Deliberately NOT the same shape as getHydratedCart - checkout doesn't need images, and it does need `active`/`stock` per row to reject checkout before ever calling out to a payment provider. */
export const getCartItemsForCheckout = async (cartId: string) => {
  const rows = await db
    .select({
      cartItemId: cartItems.id,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      priceCents: products.priceCents,
      currency: products.currency,
      stock: products.stock,
      active: products.active,
      name: products.name,
      discount: products.onlineDiscountPercent,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.cartId, cartId));
  return rows.map((row) => {
    return {
      ...row,
      priceCents: onlinePriceCents(row.priceCents, row.discount),
    };
  });
};

/* Empties a user's cart after their order has been paid, so React Query's ["cart"] cache (once refetched/invalidated on the frontend) stops showing items they already bought. Looked up by userId, not cartId, because the webhook handler only ever knows the checkout session's userId. No-op if the user has no cart row (shouldn't happen for a completed checkout, but defensive) */
export const clearCartForUser = async (userId: string) => {
  const existing = await db.query.cart.findFirst({
    where: eq(cart.userId, userId),
  });
  if (!existing) return;
  await db.delete(cartItems).where(eq(cartItems.cartId, existing.id));
  await recalculateCartTotals(existing.id);
};

/* Reconciles a guest's pre-login cart into their account cart. Called once by resolveCart the moment a request is both authenticated AND still carrying a guest cart cookie from before login. */
export const mergeGuestCartIntoUserCart = async (
  sessionCartId: string,
  userId: string,
) => {
  const guestCart = await db.query.cart.findFirst({
    where: eq(cart.sessionCartId, sessionCartId),
  });
  /* Nothing to merge: either no guest cart was ever created for this cookie, or (shouldn't happen, but defensevely) it's not a guest cart */
  if (!guestCart || guestCart.userId) {
    return;
  }
  const guestItems = await db.query.cartItems.findMany({
    where: eq(cartItems.cartId, guestCart.id),
  });
  if (guestItems.length === 0) {
    // nothing to carry over - just clean up the empty guest cart row
    await db.delete(cart).where(eq(cart.id, guestCart.id));
    return;
  }
  const userCart = await getOrCreateCart({ userId, sessionCartId: null });
  await db.transaction(async (tx) => {
    for (const item of guestItems) {
      const product = await tx.query.products.findFirst({
        where: eq(products.id, item.productId),
      });
      /* skip lines whose product no longer exists or was deactivated - nothing sane to merge for those */
      if (!product || !product.active) {
        continue;
      }
      const existingUserItem = await tx.query.cartItems.findFirst({
        where: and(
          eq(cartItems.cartId, userCart.id),
          eq(cartItems.productId, item.productId),
        ),
      });
      /* Same stock-cap rule as every other cart mutation - a merge should never push a line over what's actually available */
      const combinedQuantity = Math.min(
        (existingUserItem?.quantity ?? 0) + item.quantity,
        product.stock,
      );
      /* if stock is 0, combinedQuantity clamps to 0 - skip rather than insert a zero-quantity row, consistent with "0 means removed" user elsewhere */
      if (combinedQuantity <= 0) {
        continue;
      }
      await tx
        .insert(cartItems)
        .values({
          cartId: userCart.id,
          productId: item.productId,
          quantity: combinedQuantity,
          priceCentsAtAdd: product.priceCents,
        })
        .onConflictDoUpdate({
          target: [cartItems.cartId, cartItems.productId],
          set: {
            quantity: combinedQuantity,
            priceCentsAtAdd: product.priceCents,
            updatedAt: new Date(),
          },
        });
    }
    // cart_items on the guest cart cascade-delete with it (FK onDelete: cascade)
    await tx.delete(cart).where(eq(cart.id, guestCart.id));
  });
  await recalculateCartTotals(userCart.id);
};

/* GET /api/cart */
export const getCartHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const cartRow = await getOrCreateCart(req.cartContext!);
    const hydratedCart = await getHydratedCart(cartRow.id);
    res.json({ cart: hydratedCart });
  } catch (err) {
    next(err);
  }
};

/* POST /api/cart/items --add to cart, or increment if already present */
export const addCartItemsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = addCartItemsSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, "Datos de la solicitud no válidos");
    }
    const { productId, quantity } = parsed.data;
    const product = await db.query.products.findFirst({
      where: eq(products.id, productId),
    });
    if (!product || !product.active) {
      throw new ApiError(404, "Producto no encontrado");
    }

    const cartRow = await getOrCreateCart(req.cartContext!);

    await db.transaction(async (tx) => {
      const existingItem = await tx.query.cartItems.findFirst({
        where: and(
          eq(cartItems.cartId, cartRow.id),
          eq(cartItems.productId, productId),
        ),
      });
      const nextQuantity = (existingItem?.quantity ?? 0) + quantity;

      /* known limitation: under concurrent requests for the same product, this check can be raced past stock by a small margin. Acceptable for now --checkout still re-validates stock before charging */
      if (nextQuantity > product.stock) {
        throw new ApiError(409, `Solo quedan ${product.stock} en inventario`);
      }
      await tx
        .insert(cartItems)
        .values({
          cartId: cartRow.id,
          productId: productId,
          quantity: quantity,
          priceCentsAtAdd: product.priceCents,
        })
        .onConflictDoUpdate({
          target: [cartItems.cartId, cartItems.productId],
          set: {
            quantity: sql`${cartItems.quantity} + ${quantity}`,
            // refresh the snapshot on every add so "price changed" only ever reflects genuinely untouched cart lines.
            priceCentsAtAdd: product.priceCents,
            updatedAt: new Date(),
          },
        });
    });
    await recalculateCartTotals(cartRow.id);
    const hydratedCart = await getHydratedCart(cartRow.id);

    res.status(201).json({ cart: hydratedCart });
  } catch (err) {
    next(err);
  }
};

/* PATCH /api/cart/items/:cartItemId — set exact quantity (0 removes it) */
export const updateCartItemsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = updateCartItemsSchema.safeParse({
      ...req.body,
      cartItemId: req.params.cartItemId,
    });

    if (!parsed.success) {
      throw new ApiError(400, "Datos de la solicitud no válidos");
    }
    const { cartItemId, quantity } = parsed.data;
    const cartRow = await getOrCreateCart(req.cartContext!);
    const existingItem = await db.query.cartItems.findFirst({
      where: and(
        eq(cartItems.id, cartItemId),
        eq(cartItems.cartId, cartRow.id),
      ),
    });
    if (!existingItem) {
      throw new ApiError(404, "Artículo del carrito no encontrado");
    }
    if (quantity === 0) {
      await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
    } else {
      const product = await db.query.products.findFirst({
        where: eq(products.id, existingItem.productId),
      });
      if (!product || !product.active) {
        throw new ApiError(404, "Producto no encontrado");
      }
      if (quantity > product.stock && quantity > existingItem.quantity) {
        throw new ApiError(409, `Solo quedan ${product.stock} en inventario`);
      }
      await db
        .update(cartItems)
        .set({
          quantity: quantity,
          priceCentsAtAdd: product.priceCents,
          updatedAt: new Date(),
        })
        .where(eq(cartItems.id, cartItemId));
    }

    await recalculateCartTotals(cartRow.id);
    const hydratedCart = await getHydratedCart(cartRow.id);

    res.json({ cart: hydratedCart });
  } catch (err) {
    next(err);
  }
};

/* DELETE /api/cart/items/:cartItemId */
export const deleteCartItemsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsedParams = z
      .object({ cartItemId: z.string().uuid() })
      .safeParse(req.params);
    if (!parsedParams.success) {
      throw new ApiError(400, "Artículo no válido");
    }
    const { cartItemId } = parsedParams.data;

    const cartRow = await getOrCreateCart(req.cartContext!);

    const existingItem = await db.query.cartItems.findFirst({
      where: and(
        eq(cartItems.id, cartItemId),
        eq(cartItems.cartId, cartRow.id),
      ),
    });

    if (!existingItem) {
      throw new ApiError(404, "Artículo del carrito no encontrado");
    }

    await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
    await recalculateCartTotals(cartRow.id);
    const hydratedCart = await getHydratedCart(cartRow.id);
    res.json({ cart: hydratedCart });
  } catch (err) {
    next(err);
  }
};
