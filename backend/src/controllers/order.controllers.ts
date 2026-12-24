import { NextFunction, Request, Response } from "express";
import { getEnv } from "../config/env";
import {
  // order as ordersTable,
  orders,
  orderItems,
  products,
  user,
  UserRole,
  reviews,
  productImages,
  orderDocuments,
} from "../drizzle/schema";
import { isStaff } from "../lib/roles";
import { db } from "../drizzle/db";
import {
  and,
  asc,
  desc,
  eq,
  ilike,
  inArray,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { deleteImageKitAsset, escapeLike } from "../lib/utils";
import {
  getStreamChatServer,
  streamChatDisplayName,
  streamUserId,
} from "../lib/stream";
import { ExtendedChannelData } from "../config/type-schemas";
import { ApiError } from "../lib/api-error";
import {
  canTransition,
  FULFILLMENT_LABELS,
  isBackwardMove,
} from "../lib/order-status";
import {
  listOrdersQuerySchema,
  manageOrdersQuerySchema,
  orderIdParamSchema,
  updateFulfillmentSchema,
  dispatchSchema,
  documentQuerySchema,
  documentParamsSchema,
} from "../validators/order.validators";
import { sendOrderShippedEmail } from "../lib/order-emails";
import {
  countDocuments,
  DOCUMENT_LABELS,
  listOrderDocuments,
  listOrderEvents,
  logOrderEvent,
} from "../lib/order-extras";
import { detectImage, uploadPrivateFile } from "../lib/private-files";
import { user as accountTable } from "../drizzle/schema";

const ENV = getEnv();

export const getAllOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.session!.user.id;
    const { page, limit } = listOrdersQuerySchema.parse(req.query);
    const offset = (page - 1) * limit;

    const [orderRows, [{ total }]] = await Promise.all([
      db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.createdAt), desc(orders.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(orders)
        .where(eq(orders.userId, userId)),
    ]);

    const pagination = {
      page: page,
      limit: limit,
      total: total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };

    const orderIds = orderRows.map((order) => {
      return order.id;
    });

    // create the order Map
    const previewByOrder = new Map();

    // generate inner join to get orders & product details
    if (orderIds.length > 0) {
      const itemRows = await db
        .select({
          orderId: orderItems.orderId,
          quantity: orderItems.quantity,
          name: products.name,
          slug: products.slug,
          imageUrl: sql<
            string | null
          >`(select pi.url from product_images pi where pi.product_id = ${products.id} order by pi.is_primary desc, pi."order" asc limit 1)`,
        })
        .from(orderItems)
        .innerJoin(products, eq(orderItems.productId, products.id))
        .where(inArray(orderItems.orderId, orderIds))
        .orderBy(asc(orderItems.id));

      // generate loop for displaying
      for (const row of itemRows) {
        const list = previewByOrder.get(row.orderId) ?? [];
        list.push({
          name: row.name,
          slug: row.slug,
          quantity: row.quantity,
          imageUrl: row.imageUrl,
        });
        previewByOrder.set(row.orderId, list);
      }
    }

    const ordersPayload = orderRows.map((order) => {
      return { ...order, previewItems: previewByOrder.get(order.id) ?? [] };
    });

    res.status(200).json({ orders: ordersPayload, pagination: pagination });
  } catch (err) {
    next(err);
  }
};

/* GET SINGLE ORDER BY ID */
/* requireAuth (order.router.ts) guarantees req.session is set below. Ownership-or-staff still has to happen here: it needs the order row first to know who owns it, which requireStaff/requireRole can't check. */
export const getSingleOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = req.session!.user;
    const [singleOrder] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, req.params.id as string))
      .limit(1);
    if (!singleOrder) {
      res.status(404).json({ error: "Pedido no encontrado" });
      return;
    }
    const canAccess =
      singleOrder.userId === user.id || isStaff(user?.role as UserRole);
    if (!canAccess) {
      res.status(403).json({ error: "No tiene acceso a este pedido" });
      return;
    }
    // inner join to get the product information
    const items = await db.query.orderItems.findMany({
      where: eq(orderItems.orderId, singleOrder.id),
      with: {
        product: {
          with: {
            images: { orderBy: asc(productImages.order) },
            category: true,
          },
        },
      },
    });

    const isOwner = singleOrder.userId === user.id;
    const myRatings =
      isOwner && items.length > 0
        ? await db
            .select({ productId: reviews.productId, rating: reviews.rating })
            .from(reviews)
            .where(
              and(
                eq(reviews.userId, user.id),
                inArray(
                  reviews.productId,
                  items.map((item) => {
                    return item.productId;
                  }),
                ),
              ),
            )
        : [];

    const ratingByProduct = new Map(
      myRatings.map((row) => {
        return [row.productId, row.rating];
      }),
    );

    const [documents, events] = await Promise.all([
      listOrderDocuments(singleOrder.id),
      listOrderEvents(singleOrder.id, isStaff(user.role as UserRole)),
    ]);

    const customer = isStaff(user.role as UserRole)
      ? ((
          await db
            .select({ name: accountTable.name, email: accountTable.email })
            .from(accountTable)
            .where(eq(accountTable.id, singleOrder.userId))
            .limit(1)
        )[0] ?? null)
      : null;

    res.status(200).json({
      singleOrder: singleOrder,
      canRate:
        isOwner &&
        singleOrder.status === "paid" &&
        singleOrder.fulfillmentStatus !== "cancelled",
      items: items.map((item) => {
        return {
          id: item.id,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          product: item.product,
          myRating: ratingByProduct.get(item.product.id) ?? null,
        };
      }),
      documents: documents,
      events: events,
      customer: customer,
    });
  } catch (error) {
    next(error);
  }
};

/* CREATE STREAM CHANNEL */
/* requireAuth (order.router.ts) guarantees req.session is set below. Owner-or-staff still has to happen here, same reasoning as getSingleOrder. */
export const createStreamChannel = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = req.session!.user;
    const server = getStreamChatServer(ENV);
    const [orderDetail] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, req.params.id as string))
      .limit(1);
    if (!orderDetail) {
      res.status(404).json({ error: "Pedido no encontrado" });
      return;
    }
    const isOwner = orderDetail.userId === user.id;
    if (!isOwner && !isStaff(user.role as UserRole)) {
      res.status(401).json({ error: "No autorizado" });
      return;
    }
    if (orderDetail.status !== "paid") {
      res.status(403).json({
        error: "El pedido debe estar pagado para abrir el chat de soporte.",
      });
      return;
    }
    const streamChatUserId = streamUserId(user?.id);
    await server.upsertUser({
      id: streamChatUserId,
      name: streamChatDisplayName(user?.role, user?.name, user?.email),
    });
    const channelId = `order-${orderDetail.id}`;
    const channel = server.channel("messaging", channelId, {
      name: `Soporte - pedido ${orderDetail.id.slice(0, 8)}`,
      created_by_id: streamChatUserId,
    } as any);
    await channel.create();
    await channel.addMembers([streamChatUserId]);
    res.json({
      channelType: "messaging",
      channelId: channelId,
      streamUserId: streamChatUserId,
    });
  } catch (error) {
    next(error);
  }
};

/* VIDEO INVITE */
/* requireAuth + requireStaff (order.router.ts) guarantee req.session is set and the caller is staff — no ownership check needed, so nothing to re-verify here beyond what the route already gated. */
export const createVideoInvite = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userData = req.session!.user;
    const server = getStreamChatServer(ENV);

    const [orderDetails] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, req.params.id as string))
      .limit(1);
    if (!orderDetails || orderDetails.status !== "paid") {
      res.status(404).json({ error: "Pedido no encontrado o no pagado" });
      return;
    }
    const [owner] = await db
      .select()
      .from(user)
      .where(eq(user.id, orderDetails.userId))
      .limit(1);
    const customerSid = streamUserId(owner.id);
    await server.upsertUser({
      id: customerSid,
      name: owner.name ?? owner.email ?? "Cliente",
    });
    const staffStreamUserId = streamUserId(userData.id);
    await server.upsertUser({
      id: staffStreamUserId,
      name: streamChatDisplayName(userData.role, userData.name, userData.email),
    });
    const channelId = `order-${orderDetails.id}`;
    const channel = server.channel("messaging", channelId, {
      name: `Soporte - pedido ${orderDetails.id.slice(0, 8)}`,
      created_by_id: customerSid,
    } as ExtendedChannelData);
    await channel.create();
    await channel.addMembers([customerSid, staffStreamUserId]);
    const joinUrl = `${ENV.FRONTEND_URL.replace(/\/+$/, "")}/orders/${orderDetails.id}/call`;
    await channel.sendMessage({
      text: `Videollamada: toque Unirse (el mismo enlace para todos): ${joinUrl}`,
      user_id: staffStreamUserId,
      custom: {
        video_invite: true,
        join_url: joinUrl,
      },
    } as any);
    res.json({ ok: true, joinUrl: joinUrl });
  } catch (error) {
    next(error);
  }
};

/* PATCH /api/orders/:id/fulfillment - staff only (requireStaff in the router) */
export const updateFulfillmentHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = orderIdParamSchema.parse(req.params);
    const { status, expectedStatus } = updateFulfillmentSchema.parse(req.body);
    const actor = req.session!.user;

    const result = await db.transaction(async (tx) => {
      // lock the order row so two staff clicking at once can't both pass the checks
      const [current] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, id))
        .for("update");
      if (!current) {
        throw new ApiError(404, "Pedido no encontrado");
      }
      if (current.status !== "paid") {
        throw new ApiError(409, "Solo se pueden despachar pedidos pagados");
      }
      if (current.fulfillmentStatus !== expectedStatus) {
        throw new ApiError(
          409,
          `El pedido ya cambió a «${FULFILLMENT_LABELS[current.fulfillmentStatus]}». Revise el estado antes de continuar.`,
        );
      }
      if (!canTransition(current.fulfillmentStatus, status)) {
        throw new ApiError(
          409,
          `No se puede pasar el pedido de «${FULFILLMENT_LABELS[current.fulfillmentStatus]}» a «${FULFILLMENT_LABELS[status]}»`,
        );
      }
      const backward = isBackwardMove(current.fulfillmentStatus, status);
      if (backward && actor.role !== "admin") {
        throw new ApiError(
          403,
          "Solo un administrador puede revertir el estado de un pedido",
        );
      }
      // what each delivery method needs before the next step
      const method = current.shipMethod;
      if (status === "shipped") {
        if (method === "local" && !current.shipCourierName) {
          throw new ApiError(
            409,
            "Ingrese el nombre del mensajero antes de marcar el pedido como enviado",
          );
        }
        if (method === "bus") {
          if (!current.trackingNumber) {
            throw new ApiError(
              409,
              "Ingrese el número de guía antes de marcar el pedido como enviado",
            );
          }
          if ((await countDocuments(tx, id, "bus_receipt")) === 0) {
            throw new ApiError(
              409,
              "Suba la foto del comprobante de la flota antes de marcar el pedido como enviado",
            );
          }
        }
      }
      if (
        status === "delivered" &&
        method === "local" &&
        (await countDocuments(tx, id, "delivery_proof")) === 0
      ) {
        throw new ApiError(
          409,
          "Suba la foto del comprobante de entrega antes de marcar el pedido como entregado",
        );
      }

      // Cancelling puts the units back on the shelf
      if (status === "cancelled") {
        const lines = await tx
          .select({
            productId: orderItems.productId,
            quantity: orderItems.quantity,
          })
          .from(orderItems)
          .where(eq(orderItems.orderId, id))
          .orderBy(asc(orderItems.productId));
        for (const line of lines) {
          await tx
            .update(products)
            .set({ stock: sql`${products.stock} + ${line.quantity}` })
            .where(eq(products.id, line.productId));
        }
      }

      const now = new Date();
      const [row] = await tx
        .update(orders)
        .set({
          fulfillmentStatus: status,
          updatedAt: now,
          ...(status === "shipped" ? { shippedAt: now } : {}),
          ...(status === "delivered" ? { deliveredAt: now } : {}),
          // stepping back clears the dates only. the courier, guide number and photos stay, so nothing has to be typed again.
          ...(status === "unfulfilled" || status === "processing"
            ? { shippedAt: null }
            : {}),
          ...(status !== "delivered" ? { deliveredAt: null } : {}),
        })
        .where(eq(orders.id, id))
        .returning();

      await logOrderEvent(tx, {
        orderId: id,
        actorId: actor.id,
        type: "status",
        fromStatus: current.fulfillmentStatus,
        toStatus: status,
        note: backward ? "Revertido por un administrador" : null,
      });

      return { row: row, previous: current.fulfillmentStatus };
    });
    res.json({ order: result.row });

    // only for a real step forward: undoing something never emails the customer again
    if (status === "shipped" && result.previous === "processing") {
      void sendOrderShippedEmail(id);
    }
  } catch (err) {
    next(err);
  }
};

/* GET /api/orders/manage - staff only. Paginated, fileterable, searchable */
export const listManagedOrdersHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { page, limit, payment, fulfillment, q } =
      manageOrdersQuerySchema.parse(req.query);
    const offset = (page - 1) * limit;

    const conditions: SQL[] = [];
    if (payment) {
      conditions.push(eq(orders.status, payment));
    }
    if (fulfillment) {
      conditions.push(eq(orders.fulfillmentStatus, fulfillment));
    }
    if (q) {
      const pattern = `%${escapeLike(q)}%`;
      conditions.push(
        or(
          ilike(orders.shipFullName, pattern),
          ilike(orders.shipPhone, pattern),
          ilike(user.name, pattern),
          ilike(user.email, pattern),
          sql`${orders.id}::text ilike ${pattern}`,
        )!,
      );
    }
    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select({
          id: orders.id,
          status: orders.status,
          fulfillmentStatus: orders.fulfillmentStatus,
          totalCents: orders.totalCents,
          currency: orders.currency,
          createdAt: orders.createdAt,
          shipFullName: orders.shipFullName,
          shipReceiverName: orders.shipReceiverName,
          shipCity: orders.shipCity,
          customerName: user.name,
          customerEmail: user.email,
          shipMethod: orders.shipMethod,
          shipLocality: orders.shipLocality,
          shipDistanceKm: orders.shipDistanceKm,
        })
        .from(orders)
        .innerJoin(user, eq(orders.userId, user.id))
        .where(where)
        .orderBy(desc(orders.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(orders)
        .innerJoin(user, eq(orders.userId, user.id))
        .where(where),
    ]);
    res.json({
      orders: rows,
      pagination: {
        page: page,
        limit: limit,
        total: total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

/* GET /api/orders/manage/summary - counts for the sidebar badge */
export const manageSummaryHandler = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const [row] = await db
      .select({
        unfulfilled: sql<number>`count(*) filter (where ${orders.fulfillmentStatus} = 'unfulfilled')::int`,
        processing: sql<number>`count(*) filter (where ${orders.fulfillmentStatus} = 'processing')::int`,
      })
      .from(orders)
      .where(eq(orders.status, "paid"));
    res.json({
      unfulfilled: row?.unfulfilled ?? 0,
      processing: row?.processing ?? 0,
    });
  } catch (err) {
    next(err);
  }
};

const MAX_DOCUMENTS_PER_KIND = 5;

// PATCH /api/orders/:id/dispatch - staff only. Saves courier / guide data without changing the status
export const updateDispatchHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = orderIdParamSchema.parse(req.params);
    const input = dispatchSchema.parse(req.body);
    const actor = req.session!.user;

    const row = await db.transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, id))
        .for("update");
      if (!current) {
        throw new ApiError(404, "Pedido no encontrado");
      }
      if (current.status !== "paid") {
        throw new ApiError(409, "Solo se pueden editar pedidos pagados");
      }
      if (current.fulfillmentStatus === "cancelled") {
        throw new ApiError(409, "El pedido está cancelado");
      }

      const data: Partial<typeof orders.$inferInsert> = {};
      if (input.courierName !== undefined)
        data.shipCourierName = input.courierName;
      if (input.courierPhone !== undefined)
        data.shipCourierPhone = input.courierPhone;
      if (input.trackingUrl !== undefined)
        data.shipTrackingUrl = input.trackingUrl;
      if (input.trackingNumber !== undefined)
        data.trackingNumber = input.trackingNumber;
      if (input.feeQuoteCents !== undefined)
        data.shipFeeQuoteCents = input.feeQuoteCents;
      if (Object.keys(data).length === 0) return current;

      const [updated] = await tx
        .update(orders)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(orders.id, id))
        .returning();
      await logOrderEvent(tx, {
        orderId: id,
        actorId: actor.id,
        type: "dispatch",
        note: "Datos de despacho actualizados",
      });
      return updated;
    });
    res.json({ order: row });
  } catch (err) {
    next(err);
  }
};

// POST /api/orders/:id/documents?kind=... - staff only. The body is the raw image
export const uploadDocumentHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let uploadedFileId: string | null = null;
  try {
    const { id } = orderIdParamSchema.parse(req.params);
    const { kind } = documentQuerySchema.parse(req.query);
    const actor = req.session!.user;

    const body: unknown = req.body;
    if (!Buffer.isBuffer(body) || body.length === 0) {
      throw new ApiError(415, "Envíe una imagen JPG, PNG, or WebP");
    }
    const image = detectImage(body);
    if (!image) {
      throw new ApiError(
        415,
        "El archivo no es una imagen JPG, PNG or WebP válida",
      );
    }
    const [order] = await db
      .select({ status: orders.status })
      .from(orders)
      .where(eq(orders.id, id))
      .limit(1);
    if (!order) {
      throw new ApiError(404, "Pedido no encontrado");
    }
    if (order.status !== "paid") {
      throw new ApiError(409, "Solo se pueden subir fotos a pedidos pagados");
    }
    const uploaded = await uploadPrivateFile(
      body,
      `${kind}-${id.slice(0, 8)}.${image.ext}`,
      image.mime,
    );
    uploadedFileId = uploaded.fileId;
    const document = await db.transaction(async (tx) => {
      await tx
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.id, id))
        .for("update");
      if ((await countDocuments(tx, id, kind)) >= MAX_DOCUMENTS_PER_KIND) {
        throw new ApiError(
          409,
          `Puede subir hasta ${MAX_DOCUMENTS_PER_KIND} fotos de este tipo. Elimine una para subir otra.`,
        );
      }
      const [row] = await tx
        .insert(orderDocuments)
        .values({
          orderId: id,
          kind: kind,
          fileId: uploaded.fileId,
          filePath: uploaded.filePath,
          uploadedBy: actor.id,
        })
        .returning();
      await logOrderEvent(tx, {
        orderId: id,
        actorId: actor.id,
        type: "document",
        note: `Foto subida: ${DOCUMENT_LABELS[kind]}`,
      });
      return row;
    });

    uploadedFileId = null; // saved: keep the file
    res
      .status(201)
      .json({ document: { id: document.id, kind: document.kind } });
  } catch (err) {
    // the row was not saved, so don't leave an orphan file behind
    if (uploadedFileId) {
      try {
        await deleteImageKitAsset(ENV, uploadedFileId);
      } catch (cleanupErr) {
        console.error(
          `Failed to delete ImageKit asset ${uploadedFileId}`,
          cleanupErr,
        );
      }
    }
    next(err);
  }
};

// DELETE /api/orders/:id/documents/:documentId - staff only (admin only once delivered)
export const deleteDocumentHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, documentId } = documentParamsSchema.parse(req.params);
    const actor = req.session!.user;

    const removed = await db.transaction(async (tx) => {
      const [order] = await tx
        .select({ fulfillmentStatus: orders.fulfillmentStatus })
        .from(orders)
        .where(eq(orders.id, id))
        .for("update");
      if (!order) {
        throw new ApiError(404, "Pedido no encontrado");
      }
      if (order.fulfillmentStatus === "delivered" && actor.role !== "admin") {
        throw new ApiError(
          403,
          "Solo un administrador puede eliminar fotos de un pedido entregado",
        );
      }
      const [doc] = await tx
        .delete(orderDocuments)
        .where(
          and(
            eq(orderDocuments.id, documentId),
            eq(orderDocuments.orderId, id),
          ),
        )
        .returning();
      if (!doc) {
        throw new ApiError(404, "Foto no encontrada");
      }
      await logOrderEvent(tx, {
        orderId: id,
        actorId: actor.id,
        type: "document",
        note: `Foto eliminada: ${DOCUMENT_LABELS[doc.kind]}`,
      });
      return doc;
    });
    res.json({ success: true });
    try {
      await deleteImageKitAsset(ENV, removed.fileId);
    } catch (cleanupErr) {
      console.error(
        `Failed to delete ImageKit asset ${removed.fileId}`,
        cleanupErr,
      );
    }
  } catch (err) {
    next(err);
  }
};
