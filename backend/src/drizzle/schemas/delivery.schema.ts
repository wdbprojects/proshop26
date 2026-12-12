import {
  uuid,
  text,
  pgTable,
  boolean,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const busDestinations = pgTable(
  "bus_destinations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    carrier: text("carrier").notNull(),
    department: text("department").notNull(),
    city: text("city").notNull(),
    terminal: text("terminal").notNull(),
    notes: text("notes"),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("bus_destinations_unique_idx").on(
      table.carrier,
      table.city,
      table.terminal,
    ),
  ],
);
