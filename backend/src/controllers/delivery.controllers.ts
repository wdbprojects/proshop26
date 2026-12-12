import { NextFunction, Request, Response } from "express";
import { asc, eq } from "drizzle-orm";
import { getEnv } from "../config/env";
import { busDestinations } from "../drizzle/schema";
import { db } from "../drizzle/db";
import {
  LOCAL_DEPARTMENT,
  LOCAL_LOCALITIES,
  PICKUP_SCHEDULE,
  SERVICE_CENTER,
  SERVICE_RADIUS_KM,
} from "../config/delivery";

const ENV = getEnv();

// GET /api/delivery/options - nothing secret here, so no login necessary
export const getDeliveryOptions = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const destinations = await db
      .select({
        id: busDestinations.id,
        carrier: busDestinations.carrier,
        department: busDestinations.department,
        city: busDestinations.city,
        terminal: busDestinations.terminal,
        notes: busDestinations.notes,
      })
      .from(busDestinations)
      .where(eq(busDestinations.active, true))
      .orderBy(
        asc(busDestinations.department),
        asc(busDestinations.city),
        asc(busDestinations.carrier),
      );
    res.json({
      local: {
        department: LOCAL_DEPARTMENT,
        localities: LOCAL_LOCALITIES,
        center: SERVICE_CENTER,
        radiusKm: SERVICE_RADIUS_KM,
      },
      pickup: ENV.PICKUP_ADDRESS
        ? { ...PICKUP_SCHEDULE, address: ENV.PICKUP_ADDRESS }
        : null,
      bus: { destinations: destinations },
    });
  } catch (err) {
    next(err);
  }
};
