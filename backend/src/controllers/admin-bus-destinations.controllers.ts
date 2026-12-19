import { NextFunction, Request, Response } from "express";
import { busDestinations } from "../drizzle/schema";
import { asc, eq } from "drizzle-orm";
import { ApiError } from "../lib/api-error";
import { isUniqueViolation } from "../lib/utils";
import {
  busDestinationCreateSchema,
  busDestinationIdSchema,
  busDestinationUpdateSchema,
} from "../validators/bus-destination.vallidators";
import { db } from "../drizzle/db";

const DUPLICATE = "Ya existe un destino con esa empresa, ciudad y terminal";

// GET /api/admin/bus-destinations - all of them, active or not
export const listBusDestinations = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const rows = await db
      .select()
      .from(busDestinations)
      .orderBy(
        asc(busDestinations.department),
        asc(busDestinations.city),
        asc(busDestinations.carrier),
      );
    res.json({ destinations: rows });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/bus-destinations
export const createBusDestination = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const input = busDestinationCreateSchema.parse(req.body);
    const [row] = await db
      .insert(busDestinations)
      .values({ ...input, notes: input.notes || null })
      .returning();
    res.status(201).json({ destination: row });
  } catch (err) {
    if (isUniqueViolation(err)) return next(new ApiError(409, DUPLICATE));
    next(err);
  }
};

// PATCH /api/admin/bus-destinations/:id
export const updateBusDestination = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = busDestinationIdSchema.parse(req.params);
    const input = busDestinationUpdateSchema.parse(req.body);

    const data: Partial<typeof busDestinations.$inferInsert> = {};
    if (input.carrier !== undefined) data.carrier = input.carrier;
    if (input.department !== undefined) data.department = input.department;
    if (input.city !== undefined) data.city = input.city;
    if (input.terminal !== undefined) data.terminal = input.terminal;
    if (input.notes !== undefined) data.notes = input.notes || null;
    if (input.active !== undefined) data.active = input.active;
    if (Object.keys(data).length === 0) {
      throw new ApiError(400, "No hay campos para actualizar");
    }

    const [row] = await db
      .update(busDestinations)
      .set(data)
      .where(eq(busDestinations.id, id))
      .returning();
    if (!row) throw new ApiError(404, "Destino no encontrado");
    res.json({ destination: row });
  } catch (err) {
    if (isUniqueViolation(err)) return next(new ApiError(409, DUPLICATE));
    next(err);
  }
};

// DELETE /api/admin/bus-destinations/:id - orders keep their own copy of the carrier and terminal, so this is safe
export const deleteBusDestination = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = busDestinationIdSchema.parse(req.params);
    const [row] = await db
      .delete(busDestinations)
      .where(eq(busDestinations.id, id))
      .returning();
    if (!row) throw new ApiError(404, "Destino no encontrado");
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
