import {
  pgTable,
  uuid,
  integer,
  text,
  boolean,
  timestamp,
  check,
} from "drizzle-orm/pg-core";
import { products } from "./products.schema";
import { categories } from "./categories.schema";
import { relations, sql } from "drizzle-orm";

export const heroSlides = pgTable(
  "hero_slides",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id").references(
      () => {
        return products.id;
      },
      { onDelete: "cascade" },
    ),
    categoryId: uuid("category_id").references(
      () => {
        return categories.id;
      },
      { onDelete: "cascade" },
    ),
    eyebrow: text("eyebrow"),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    ctaLabel: text("cta_label").notNull().default("Ver oferta"),
    imageUrl: text("image_url"),
    imageKitFileId: text("image_kit_file_id"),
    sortOrder: integer("sort_order").notNull().default(0),
    active: boolean("active").notNull().default(true),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => {
        return new Date();
      }),
  },
  (table) => [
    // a slide points to a product OR a category, never both
    check(
      "hero_slides_one_target",
      sql`num_nonnulls(${table.productId}, ${table.categoryId}) = 1`,
    ),
  ],
);

export const heroSlidesRelations = relations(heroSlides, ({ one }) => {
  return {
    product: one(products, {
      fields: [heroSlides.productId],
      references: [products.id],
    }),
    category: one(categories, {
      fields: [heroSlides.categoryId],
      references: [categories.id],
    }),
  };
});
