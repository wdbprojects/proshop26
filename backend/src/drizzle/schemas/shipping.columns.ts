import { doublePrecision, text } from "drizzle-orm/pg-core";

export type DeliveryMethod = "local" | "bus" | "pickup";

export const shippingColumns = () => {
  return {
    shipMethod: text("ship_method")
      .$type<DeliveryMethod>()
      .notNull()
      .default("local"),
    shipFullName: text("ship_full_name"),
    shipPhone: text("ship_phone"),
    shipCity: text("ship_city"),
    shipLocality: text("ship_locality"),
    shipZone: text("ship_zone"),
    shipStreet: text("ship_street"),
    shipReference: text("ship_reference"),
    shipLatitude: doublePrecision("ship_latitude"),
    shipLongitude: doublePrecision("ship_longitude"),
    shipDistanceKm: doublePrecision("ship_distance_km"),
    shipBusCarrier: text("ship_bus_carrier"),
    shipBusTerminal: text("ship_bus_terminal"),
    shipReceiverName: text("ship_receiver_name"),
    shipReceiverCi: text("ship_receiver_ci"),
  };
};
