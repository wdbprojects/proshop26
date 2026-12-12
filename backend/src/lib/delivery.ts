import { eq, and } from "drizzle-orm";
import { LOCAL_DEPARTMENT, SERVICE_CENTER } from "../config/delivery";
import { getEnv } from "../config/env";
import { busDestinations } from "../drizzle/schema";

import type { DeliveryInput } from "../validators/checkout.validators";
import { distanceKm } from "./geo";
import { db } from "../drizzle/db";
import { ApiError } from "./api-error";

const ENV = getEnv();

const NONE = {
  shipLocality: null,
  shipZone: null,
  shipStreet: null,
  shipReference: null,
  shipLatitude: null,
  shipLongitude: null,
  shipDistanceKm: null,
  shipBusCarrier: null,
  shipBusTerminal: null,
  shipReceiveName: null,
  shipReceiverCi: null,
};

// turns the validated request into the columns saved on the checkout session (and later copied to the order).
// bus data comes from our own table, never from the client.
export const resolveDelivery = async (input: DeliveryInput) => {
  if (input.method === "local") {
    const { latitude, longitude } = input;
    const distance =
      latitude !== null && longitude !== null
        ? distanceKm(
            SERVICE_CENTER.lat,
            SERVICE_CENTER.lng,
            latitude,
            longitude,
          )
        : null;
    return {
      ...NONE,
      shipMethod: "local" as const,
      shipFullName: input.fullName,
      shipPhone: input.phone,
      shipCity: LOCAL_DEPARTMENT,
      shipLocality: input.locality,
      shipZone: input.zone || null,
      shipStreet: input.street || null,
      shipReference: input.reference || null,
      shipLatitude: latitude,
      shipLongitude: longitude,
      shipDistanceKm: distance === null ? null : Math.round(distance * 10) / 10,
    };
  }

  if (input.method === "bus") {
    const [destination] = await db
      .select()
      .from(busDestinations)
      .where(
        and(
          eq(busDestinations.id, input.destinationId),
          eq(busDestinations.active, true),
        ),
      )
      .limit(1);
    if (!destination) {
      throw new ApiError(
        409,
        "El destino elegido ya no está disponible. Elija otro. ",
      );
    }
    return {
      ...NONE,
      shipMethod: "bus" as const,
      shipFullName: input.fullName,
      shipPhone: input.phone,
      shipCity: destination.department,
      shipLocality: destination.city,
      shipBusCarrier: destination.carrier,
      shipBusTerminal: destination.terminal,
      shipReceiverName: input.receiverName,
      shipReceiverCi: input.receiverCi,
    };
  }

  if (!ENV.PICKUP_ADDRESS) {
    throw new ApiError(
      409,
      "El recojo en tienda no está disponible por el momento.",
    );
  }

  return {
    ...NONE,
    shipMethod: "pickup" as const,
    shipFullName: input.fullName,
    shipPhone: input.phone,
    shipCity: LOCAL_DEPARTMENT,
  };
};
