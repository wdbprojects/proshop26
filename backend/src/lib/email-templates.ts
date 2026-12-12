const BRAND = "Mercia Online";
import { aborted } from "node:util";
import { PICKUP_SCHEDULE } from "../config/delivery";

const escapeHtml = (value: string) => {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

const layout = ({
  title,
  intro,
  details = "",
  buttonLabel,
  url,
  footnote,
}: {
  title: string;
  intro: string;
  details?: string;
  buttonLabel: string;
  url: string;
  footnote: string;
}) => {
  return `
    <div style="font-family: Arial, sans-serif; background: #f4f4f5; padding: 24px;">
      <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 32px;">
        <h1 style="margin: 0 0 16px; font-size: 22px; color: #0a1b2a;">${escapeHtml(BRAND)}</h1>
        <h2 style="margin: 0 0 12px; font-size: 18px; color: #111;">${escapeHtml(title)}</h2>
        <p style="color: #333; line-height: 1.5;">${intro}</p>
        ${details}
        <p style="margin: 24px 0;"><a href="${url}" style="background: #ff6a00; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">${escapeHtml(buttonLabel)}</a></p>
        <p style="color: #666; font-size: 13px; line-height: 1.5;">Si el botón no funciona, copie este enlace en su navegador:<br />${url}</p>
        <p style="color: #999; font-size: 12px;">${escapeHtml(footnote)}</p>
      </div>
    </div>
  `;
};

export const verifyEmailTemplate = (name: string, url: string) => {
  return {
    subject: `Verifique su correo electrónico en ${BRAND}`,
    html: layout({
      title: "Verifique su correo electrónico",
      intro: `Hola ${escapeHtml(name)}, confirme su correo electrónico para terminar de crear su cuenta.`,
      buttonLabel: "Verificar correo",
      url: url,
      footnote: "Si Ud. no creó una cuenta, puede ignorar este correo.",
    }),
    text: `Hola ${name},\n\nConfirme su correo electrónico para terminar de crear su cuenta\n${url}\n\nSi Ud. no creo una cuenta, ignore este correo.`,
  };
};

export const resetPasswordTemplate = (name: string, url: string) => {
  return {
    subject: "Restablezca su contraseña de ${BRAND}",
    html: layout({
      title: "Restablezca su contraseña",
      intro: `Hola ${escapeHtml(name)}, `,
      buttonLabel: "Elegir nueva contraseña",
      url: url,
      footnote:
        "Si Ud. no lo solicitó, puede ignorar este correo. Su contraseña no cambiará.",
    }),
    text: `Hola ${name},\n\nRestablezca su contraseña (el enlace vence en una hora):\n${url}\n\nSi Ud. no lo solicitó, ignore este correo.`,
  };
};

const money = (cents: number, currency: string) => {
  return new Intl.NumberFormat("es-BO", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
};

export type EmailOrderItem = {
  name: string;
  quantity: number;
  unitPriceCents: number;
};

export const orderConfirmedTemplate = (input: {
  name: string;
  orderId: string;
  items: EmailOrderItem[];
  totalCents: number;
  currency: string;
  url: string;
}) => {
  const short = input.orderId.slice(0, 8);
  const rows = input.items
    .map((item) => {
      return `<tr>
      <td style="padding: 6px 0px; color: #333333;">${item.quantity} x ${escapeHtml(item.name)}</td>
      <td style="padding: 6px 0px; text-align: right; color: #333333;">${item.quantity} x ${money(item.unitPriceCents * item.quantity, input.currency)}</td>
    </tr>`;
    })
    .join("");
  const details = `<table style="width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px;">
    ${rows}
    <tr>
      <td style="padding-top: 10px; border-top: 1px solid #EEEEEE; font-weight: bold; ">Total</td>
      <td style="padding-top: 10px; border-top: 1px solid #EEEEEE; text-align: right; font-weight: bold;">${money(input.totalCents, input.currency)}</td>
    </tr>
  </table>`;

  return {
    subject: `Pedido #${short} confirmado`,
    html: layout({
      title: `Gracias por su compra, ${input.name}`,
      intro: `Recibimos su pago del pedido <strong>#${short}</strong>. Le escribiremos de nuevo cuando sea enviado.`,
      details: details,
      buttonLabel: "Ver su pedido",
      url: input.url,
      footnote: "¿Consultas? Abra el pedido y use el chat de soporte.",
    }),
    text: `Gracias por su compra, ${input.name}.\n\nEl pedido #${short} está confirmado. Total: ${money(input.totalCents, input.currency)}.\nVer pedido: ${input.url}`,
  };
};

export type ShippedEmailInput = {
  name: string;
  orderId: string;
  method: "local" | "bus" | "pickup";
  url: string;
  courierName: string | null;
  courierPhone: string | null;
  trackingUrl: string | null;
  trackingNumber: string | null;
  feeQuoteCents: number | null;
  carrier: string | null;
  terminal: string | null;
  receiverName: string | null;
  receiverCi: string | null;
  pickupAddress: string | null;
};
type DetailRow = { label: string; value: string; link?: string };

export const orderShippedTemplate = (input: ShippedEmailInput) => {
  const short = input.orderId.slice(0, 8);
  const fee =
    input.feeQuoteCents !== null ? money(input.feeQuoteCents, "bob") : null;
  const rows: DetailRow[] = [];
  let subject: string;
  let title: string;
  let intro: string;
  let buttonLabel = "Ver mi pedido";
  let footnote: string;

  if (input.method === "local") {
    subject = `Su pedido #${short} va en camino`;
    title = "Su pedido va en camino";
    intro = `Hola ${escapeHtml(input.name)}, su pedido <strong># ${short}</strong> va en camino. El mensajero puede llamarle al teléfono que nose dio.`;
    if (input.courierName)
      rows.push({ label: "Mensajero", value: input.courierName });
    if (input.courierPhone)
      rows.push({ label: "Teléfono del mensajero", value: input.courierPhone });
    if (input.trackingUrl) {
      rows.push({
        label: "Seguimiento",
        value: "Abrir enlace de seguimiento",
        link: input.trackingUrl,
      });
    }
    rows.push({
      label: "Costo del envío",
      value: `${fee ? `aprox. ${fee}. ` : ""}Se paga directamente al mensajero al recibir el pedido`,
    });
    footnote =
      "Su pedido ya está pagado: no entregue dinero por los productos.";
  } else if (input.method === "bus") {
    subject = `Su pedido #${short} fue enviado por flota`;
    title = "Su pedido fue enviado por flota";
    intro = `Hola ${escapeHtml(input.name)}, su pedido <strong># ${short}</strong> ya va hacia su destino. Ud. lo recoge en la terminal.`;
    if (input.carrier) rows.push({ label: "Empresa", value: input.carrier });
    if (input.terminal) rows.push({ label: "Terminal", value: input.terminal });
    if (input.trackingNumber)
      rows.push({ label: "Número de guía", value: input.trackingNumber });
    if (input.receiverName) {
      rows.push({
        label: "Recoge",
        value: `${input.receiverName}${input.receiverCi ? `(CI ${input.receiverCi})` : ""}`,
      });
    }
    rows.push({
      label: "Flete",
      value: `${fee ? `aprox. ${fee}. ` : ""}Se paga en la terminal al recoger`,
    });
    buttonLabel = "Ver comprobante de envío";
    footnote =
      "Quien recoja debe presentar su documento de identidad. La foto del comprobante está en la página de su pedido.";
  } else {
    subject = `Su pedido #${short} está listo para recoger`;
    title = "Su pedido está listo";
    intro = `Hola ${escapeHtml(input.name)}, su pedido <strong>#${short}</strong> está listo para recoger en nuestra tienda.`;
    if (input.pickupAddress) {
      rows.push({ label: "Dirección", value: input.pickupAddress });
    }
    rows.push({
      label: "Horacio",
      value: `${PICKUP_SCHEDULE.days}, ${PICKUP_SCHEDULE.hours}`,
    });
    footnote =
      "Presente su número de pedido y su documento de identidad. Recoger en tienda no tiene costo.";
  }

  const details = `<div style="margin-top: 16px; font-size: 14px;">${rows
    .map((row) => {
      const value = row.link
        ? `<a href="${escapeHtml(row.link)}" style="color:#FF6A00;">${escapeHtml(row.value)}</a>`
        : escapeHtml(row.value);
      return `<p style="margin: 4px 0px; color: #333;"><strong>${escapeHtml(row.label)}:</strong> ${value}</p>`;
    })
    .join("")}</div>`;

  const text = [
    `Hola ${input.name},`,
    "",
    title + ` (pedido #${short}).`,
    ...rows.map((row) => `${row.label}: ${row.link ?? row.value}`),
    "",
    footnote,
    `Ver pedido: ${input.url}`,
  ].join("\n");

  return {
    subject: subject,
    html: layout({
      title: title,
      intro: intro,
      details: details,
      buttonLabel: buttonLabel,
      url: input.url,
      footnote: footnote,
    }),
    text: text,
  };
};
