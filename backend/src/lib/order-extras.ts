import { db } from "../drizzle/db";
import { and, asc, eq, sql } from "drizzle-orm";
import type {
  FulfillmentStatus,
  OrderDocumentKind,
  OrderEventType,
} from "../drizzle/schema";
import { orderDocuments, orderEvents, user } from "../drizzle/schema";
import { signedFileUrl } from "./private-files";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export const DOCUMENT_LABELS: Record<OrderDocumentKind, string> = {
  bus_receipt: "comprobante de la flota",
  delivery_proof: "comprobante de la entrega",
};

export const logOrderEvent = async (
  tx: Tx,
  input: {
    orderId: string;
    actorId: string | null;
    type: OrderEventType;
    fromStatus?: FulfillmentStatus | null;
    toStatus?: FulfillmentStatus | null;
    note?: string | null;
  },
) => {
  await tx.insert(orderEvents).values({
    orderId: input.orderId,
    actorId: input.actorId,
    type: input.type,
    fromStatus: input.fromStatus ?? null,
    toStatus: input.toStatus ?? null,
    note: input.note ?? null,
  });
};

export const countDocuments = async (
  tx: Tx,
  orderId: string,
  kind: OrderDocumentKind,
) => {
  const [row] = await tx
    .select({ total: sql<number>`count(*)::int` })
    .from(orderDocuments)
    .where(
      and(eq(orderDocuments.orderId, orderId), eq(orderDocuments.kind, kind)),
    );
  return row?.total ?? 0;
};

// Photos with a link that works for one hour. A signing problem must never break the whole order page.
export const listOrderDocuments = async (orderId: string) => {
  const rows = await db
    .select()
    .from(orderDocuments)
    .where(eq(orderDocuments.orderId, orderId))
    .orderBy(asc(orderDocuments.createdAt));

  return rows.map((row) => {
    let url: string | null = null;
    try {
      url = signedFileUrl(row.filePath);
    } catch (err) {
      console.error("Could not sign the document URL", err);
    }
    return { id: row.id, kind: row.kind, createdAt: row.createdAt, url: url };
  });
};

// Customers only see status steps. Staff see everything, with who did it.
export const listOrderEvents = async (orderId: string, forStaff: boolean) => {
  const rows = await db
    .select({
      id: orderEvents.id,
      type: orderEvents.type,
      toStatus: orderEvents.toStatus,
      note: orderEvents.note,
      createdAt: orderEvents.createdAt,
      actorName: user.name,
    })
    .from(orderEvents)
    .leftJoin(user, eq(orderEvents.actorId, user.id))
    .where(eq(orderEvents.orderId, orderId))
    .orderBy(asc(orderEvents.createdAt));

  return rows
    .filter((row) => {
      return forStaff || row.type === "status";
    })
    .map((row) => {
      return {
        id: row.id,
        type: row.type,
        toStatus: row.toStatus,
        note: forStaff ? row.note : null,
        actorName: forStaff ? row.actorName : null,
        createdAt: row.createdAt,
      };
    });
};
