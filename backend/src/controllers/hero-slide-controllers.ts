import { NextFunction, Request, Response } from "express";
import { and, asc, count, eq, gt, isNull, ne, or, sql } from "drizzle-orm";
import { getEnv } from "../config/env";
import { db } from "../drizzle/db";
import { heroSlides, productImages } from "../drizzle/schema";
import {
  heroSlideIdSchema,
  HeroSlideInput,
  heroSlideSchema,
} from "../validators/hero-slide.validators";
import { ApiError } from "../lib/api-error";
import { deleteImageKitAsset, isForeignKeyViolation } from "../lib/utils";

const ENV = getEnv();
const MAX_ACTIVE_SLIDES = 6;

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const findSlides = () => {
  return db.query.heroSlides.findMany({
    orderBy: [asc(heroSlides.sortOrder), asc(heroSlides.createdAt)],
    with: {
      product: {
        with: { images: { orderBy: [asc(productImages.order)], limit: 1 } },
      },
      category: true,
    },
  });
};

// scheduled slides count too, so there can never be more than 6 at the same time
const ensureRoom = async (
  tx: Tx,
  input: HeroSlideInput,
  excludeId?: string,
) => {
  const expired = input.endsAt !== null && input.endsAt <= new Date();
  if (!input.active || expired) return;

  // one writer at a time, so two people can't both take the last place
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext('hero_slides'))`);

  const [{ total }] = await tx
    .select({ total: count() })
    .from(heroSlides)
    .where(
      and(
        eq(heroSlides.active, true),
        or(isNull(heroSlides.endsAt), gt(heroSlides.endsAt, new Date())),
        excludeId ? ne(heroSlides.id, excludeId) : undefined,
      ),
    );
  if (total >= MAX_ACTIVE_SLIDES) {
    throw new ApiError(
      409,
      `Solo puede haber ${MAX_ACTIVE_SLIDES} anuncios activos. Desactive uno primero`,
    );
  }
};

const removeImage = async (fileId: string | null) => {
  if (!fileId) return;
  try {
    await deleteImageKitAsset(ENV, fileId);
  } catch (err) {
    console.error(`Failed to delete hero image ${fileId}`, err);
  }
};

// GET /api/hero-slides - public: only what a customer should see right now
export const listHeroSlides = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const now = new Date();
    const rows = await findSlides();
    const slides = rows
      .filter((row) => {
        if (!row.active) return false;
        if (row.startsAt && row.startsAt > now) return false;
        if (row.endsAt && row.endsAt <= now) return false;
        if (row.product) return row.product.active && row.product.stock > 0;
        return Boolean(row.category?.active);
      })
      .slice(0, MAX_ACTIVE_SLIDES)
      .map((row) => {
        return {
          id: row.id,
          eyebrow: row.eyebrow,
          title: row.title,
          subtitle: row.subtitle,
          ctaLabel: row.ctaLabel,
          image: row.imageUrl ?? row.product?.images[0]?.url ?? null,
          target: row.product
            ? { type: "product" as const, slug: row.product.slug }
            : { type: "category" as const, slug: row.category!.slug },
          product: row.product
            ? {
                name: row.product.name,
                priceCents: row.product.priceCents,
                currency: row.product.currency,
                onlineDiscountPercent: row.product.onlineDiscountPercent,
              }
            : null,
        };
      });
    res.json({ slides: slides });
  } catch (err) {
    next(err);
  }
};

// GET /api/hero-slides/manage - staff: everything
export const listManagedHeroSlides = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const slides = await findSlides();
    res.json({ slides: slides, maxActive: MAX_ACTIVE_SLIDES });
  } catch (err) {
    next(err);
  }
};

// POST /api/hero-slides/manage
export const createHeroSlide = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const input = heroSlideSchema.parse(req.body);
    const slide = await db.transaction(async (tx) => {
      await ensureRoom(tx, input);
      const [row] = await tx.insert(heroSlides).values(input).returning();
      return row;
    });
    res.status(201).json({ slide: slide });
  } catch (err) {
    if (isForeignKeyViolation(err)) {
      return next(new ApiError(400, "El producto o la categoría no existe"));
    }
    next(err);
  }
};

// PUT /api/hero-slides/manage/:id - the whole slide
export const updateHeroSlide = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = heroSlideIdSchema.parse(req.params);
    const input = heroSlideSchema.parse(req.body);
    const { slide, oldFileId } = await db.transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(heroSlides)
        .where(eq(heroSlides.id, id))
        .for("update");
      if (!current) throw new ApiError(404, "Anuncio no encontrado");
      await ensureRoom(tx, input, id);
      const [row] = await tx
        .update(heroSlides)
        .set(input)
        .where(eq(heroSlides.id, id))
        .returning();
      const replaced = current.imageKitFileId !== input.imageKitFileId;
      return {
        slide: row,
        oldFileId: replaced ? current.imageKitFileId : null,
      };
    });
    res.json({ slide: slide });
    void removeImage(oldFileId);
  } catch (err) {
    if (isForeignKeyViolation(err)) {
      return next(new ApiError(400, "El producto o la categoría no existe"));
    }
    next(err);
  }
};

// DELETE - /api/hero-slides/manage/:id
export const deleteHeroSlide = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = heroSlideIdSchema.parse(req.params);
    const [row] = await db
      .delete(heroSlides)
      .where(eq(heroSlides.id, id))
      .returning();
    if (!row) throw new ApiError(404, "Anuncio no encontrado");
    res.json({ success: true });
    void removeImage(row.imageKitFileId);
  } catch (err) {
    next(err);
  }
};
