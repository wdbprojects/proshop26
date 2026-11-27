const BRAND = "Mercia Online";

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

export const orderShippedTemplate = (input: {
  name: string;
  orderId: string;
  trackingNumber: string | null;
  url: string;
}) => {
  const short = input.orderId.slice(0, 8);
  const details = input.trackingNumber
    ? `<p style="color: #333333;">Tracking number: <strong style="font-family: monospace;">${escapeHtml(input.trackingNumber)}</strong></p>`
    : "";
  return {
    subject: `Su pedido #${short} está en camino`,
    html: layout({
      title: "Su pedido fue enviado",
      intro: `Hola ${escapeHtml(input.name)}, su pedido <strong>#${short}</strong> está en camino. El delivery puedo llamarle al teléfono que nos dio.`,
      details: details,
      buttonLabel: "Ver su pedido",
      url: input.url,
      footnote: "También puede ver el estado en la página del pedido",
    }),
    text: `Hola ${input.name},\n\nSu pedido #${short} fue enviado. ${input.trackingNumber ? `\nNúmero de seguimiento: ${input.trackingNumber}` : ""}\nVer pedido: ${input.url}`,
  };
};
