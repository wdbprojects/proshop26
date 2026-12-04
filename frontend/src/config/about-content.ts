import { CONTACT_EMAIL, CONTACT_PHONE, LegalSection } from "@/config/legal";
import { BRAND_NAME } from "@/config/brand";
import { ONLINE_DISCOUNT_PERCENT } from "@/config/store";

export const ABOUT_SECTIONS: LegalSection[] = [
  {
    title: "Quiénes somos",
    paragraphs: [
      `${BRAND_NAME} es una tienda boliviana que reúne en un solo lugar productos de tecnología, hogar, salud y mucho más. [COMPLETAR: su historia en dos o tres frases].`,
    ],
  },
  {
    title: "Cómo funciona",
    items: [
      `Pague en línea (QR o tarjeta) y obtenga un descuento que se aplica automáticamente (hasta ${ONLINE_DISCOUNT_PERCENT}% en la mayoría de los productos).`,
      'En La Paz y El Alto, marque su ubicación en el mapa y un "delivery" le lleva el pedido. En otras ciudades enviamos por flota. También puede recoger en nuestra tienda.',
      "Reciba correos de confirmación y de envío, y siga su pedido desde su cuenta.",
      "Escríbanos desde el chat de su pedido si necesita ayuda.",
    ],
  },
  {
    title: "Contacto",
    paragraphs: [`Escríbanos a ${CONTACT_EMAIL} o al ${CONTACT_PHONE}.`],
  },
];
