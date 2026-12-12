import { pgTable, text, uuid, index, timestamp } from "drizzle-orm/pg-core";
import { orders, type FulfillmentStatus } from "./orders.schema";
import { user } from "./auth.schema";

export type OrderDocumentKind = "bus_receipt" | "delivery_proof";
export type OrderEventType = "status" | "dispatch" | "document";

export const orderDocuments = pgTable(
  "order_documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    kind: text("kind").$type<OrderDocumentKind>().notNull(),
    fileId: text("file_id").notNull(),
    filePath: text("file_path").notNull(),
    uploadedBy: text("uploaded_by").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("order_documents_order_idx").on(table.orderId)],
);

export const orderEvents = pgTable(
  "order_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    actorId: text("actor_id").references(() => user.id, {
      onDelete: "set null",
    }),
    type: text("type").$type<OrderEventType>().notNull(),
    fromStatus: text("from_status").$type<FulfillmentStatus>(),
    toStatus: text("to_status").$type<FulfillmentStatus>(),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("order_events_order_idx").on(table.orderId, table.createdAt),
  ],
);
