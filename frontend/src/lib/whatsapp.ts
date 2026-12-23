import { BRAND_NAME } from "@/config/brand";
import { IOrder } from "@/config/type-schemas";
import { formatPrice } from "@/lib/utils";

type OrderLike = Omit<IOrder, "previewItems">;

// Bolivian mobile numbers have 8 digits (6xxxxxxx or 7xxxxxxx). Landlines can't use WhatsApp.
export const whatsappNumber = (phone: string | null | undefined) => {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("591") && digits.length === 11) return digits;
  if (digits.length === 8 && /^[67]/.test(digits)) return `591${digits}`;
  return null;
};

export const openWhatsApp = (
  phone: string | null | undefined,
  text: string,
) => {
  window.open(whatsappLink(phone, text), "_blank", "noopener,noreferrer");
};

const shortId = (order: OrderLike) => {
  return order.id.slice(0, 8);
};

const firstName = (order: OrderLike) => {
  return (order.shipFullName ?? "").trim().split(/\s+/)[0] ?? "";
};

const mapsLink = (order: OrderLike) => {
  if (order.shipLatitude === null || order.shipLongitude === null) return null;
  return `https://www.google.com/maps/search/?api=1&query=${order.shipLatitude},${order.shipLongitude}`;
};

export const courierMessage = (order: OrderLike, itemCount: number) => {
  const lines = [
    `Pedido #${shortId(order)} - ${BRAND_NAME}`,
    "Entrega a domicilio",
    `Cliente: ${order.shipFullName}`,
    `Teléfono: ${order.shipPhone}`,
  ];
  const address = [order.shipStreet, order.shipZone, order.shipLocality]
    .filter(Boolean)
    .join(", ");
  if (address) lines.push(`Dirección: ${address}`);
  if (order.shipReference) lines.push(`Referencia: ${order.shipReference}`);
  const maps = mapsLink(order);
  if (maps) lines.push(`Ubicación: ${maps}`);
  lines.push(
    `Contenido: ${itemCount} ${itemCount === 1 ? "artículo" : "artículos"}`,
    "",
    "El pedido YA ESTÁ PAGADO: no cobre los productos. El costo de envío lo paga el cliente directamente al mensajero",
  );
  return lines.join("\n");
};

export const customerMessage = (
  order: OrderLike,
  orderUrl: string,
  pickup: { days: string; hours: string; address: string } | null,
) => {
  const id = shortId(order);
  const greeting = `Hola ${firstName(order)}, le escribimos de ${BRAND_NAME}`;
  const fee =
    order.shipFeeQuoteCents !== null
      ? ` (aprox. ${formatPrice(order.shipFeeQuoteCents, order.currency)})`
      : "";

  if (order.shipMethod === "local") {
    const lines = [
      `${greeting} Su pedido #${id} va en camino${order.shipCourierName ? ` con ${order.shipCourierName}` : ""}`,
    ];
    if (order.shipCourierPhone) {
      lines.push(`Teléfono del mensajero: ${order.shipCourierPhone}`);
    }
    if (order.shipTrackingUrl)
      lines.push(`Seguimiento: ${order.shipTrackingUrl}`);
    lines.push(
      `El costo del envío${fee} se paga directamente al mensajero al recibir el pedido. Los productos ya están pagados.`,
      `Detalle de su pedido: ${orderUrl}`,
    );
    return lines.join("\n");
  }

  if (order.shipMethod === "bus") {
    const lines = [`${greeting} Su pedido #${id} fue enviado por flota.`];
    if (order.shipBusCarrier) lines.push(`Empres: ${order.shipBusCarrier}`);
    if (order.shipBusTerminal) lines.push(`Terminal: ${order.shipBusTerminal}`);
    if (order.trackingNumber)
      lines.push(`Número de guía: ${order.trackingNumber}`);
    if (order.shipReceiverName) {
      lines.push(
        `Recoge: ${order.shipReceiverName}${order.shipReceiverCi ? ` (CI ${order.shipReceiverCi})` : ""}`,
      );
    }
    lines.push(
      `El flete${fee} se paga en la terminal al recoger. Quien recoja debe presentar su documento de identidad.`,
      `Detalle de su pedido: ${orderUrl}`,
    );
    return lines.join("\n");
  }

  const lines = [`${greeting} Su pedido #${id} está listo para recoger.`];
  if (pickup) {
    lines.push(
      `Dirección: ${pickup.address}`,
      `Horario: ${pickup.days}, ${pickup.hours}`,
    );
  }
  lines.push("Presente su número de pedido y su documento de identidad.");
  return lines.join("\n");
};

export const coordinationMessage = (order: OrderLike, km: number) => {
  return `Hola ${firstName(order)}, le escribimos de ${BRAND_NAME}. El punto de entrega que marcó para su pedido ${shortId(order)} está a unos ${Math.round(km)} km de nuestra zona habitual (La Paz y El Alto). Para coordinar la entrega, ¿podemos confirmar con Ud. la ubicación y el costo del envío?`;
};

export const whatsappLink = (
  phone: string | null | undefined,
  text: string,
) => {
  const number = whatsappNumber(phone);
  return `https://wa.me/${number ?? ""}?text=${encodeURIComponent(text)}`;
};
