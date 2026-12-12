import { BRAND_NAME } from "./brand";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  LEGAL_ADDRESS,
  LEGAL_NAME,
  LEGAL_NIT,
  LegalSection,
} from "@/config/legal";

export const TERMS_SECTIONS: LegalSection[] = [
  {
    title: "Quiénes somos",
    paragraphs: [
      `${BRAND_NAME} es una tienda en línea operada por ${LEGAL_NAME} (NIT ${LEGAL_NIT}, con domicilio en ${LEGAL_ADDRESS}. Puede escribirnos a ${CONTACT_EMAIL} o al ${CONTACT_PHONE}.)`,
    ],
  },
  {
    title: "Su cuenta",
    items: [
      "Usted debe ser mayor de edad, o contar con la autorización de su padre, madre o tutor.",
      "Debe proporcionar datos verdaderos y mantenerlos actualizados.",
      "Para comprar necesita una cuenta con el correo electrónico verificado.",
      "Usted es responsable de la confidencialidad de su contraseña y de la actividad de su cuenta.",
      "Podemos suspender las cuentas que se usen para fraude o abuso.",
    ],
  },
  {
    title: "Products y precios",
    paragraphs: [
      "Todos los precios están expresados en bolivianos (Bs).",
      "El precio de lista corresponde a los pedidos hechos por teléfono con pago en la entrega. Al pagar en línea (QR o tarjeta) se aplica el descuento indicado en cada producto. El porcentaje puede variar entre productos y cambiar con el tiempo, y el precio final es el que usted ve en su carrito antes de pagar.",
      "Las fotografías son referenciales. Si detectamos un error evidente de precio o de descripción, podemos cancelar el pedido y reembolsar lo pagado.",
      "La disponibilidad depende del inventario. Si un producto se agota entre su pago y el despacho, le avisaremos y le ofreceremos un reembolso.",
    ],
  },
  {
    title: "Pedidos y pagos",
    items: [
      "Aceptamos pago con QR bancario y con tarjeta de crédito o débito. Algunas tarjetas bolivianas rechazan pagos internacionales.",
      "El pedido se crea cuando se confirma el pago, y le enviamos un correo de confirmación.",
      "El código QR tiene un tiempo limitado de validez. Si vence sin pago, no se realiza ningún cobro y puede generar uno nuevo.",
      "Los pagos con tarjeta los procesa Polar. Nosotros no vemos ni guardamos los datos de su tarjeta.",
    ],
  },
  {
    title: "Entrega",
    paragraphs: ["Ofrecemos tres formas de recibir su pedido:"],
    items: [
      "Entrega a domicilio (por ahora solo en La Paz y El Alto): un mensajero lleva el pedido a la ubicación que usted marca en el mapa. El costo depende de la distancia y del tamaño del pedido; lo cotizamos con el mensajero y se lo informamos. Usted lo paga directamente al mensajero al recibir el pedido, por el medio que este acepte (efectivo, QR u otro). El pago del envío es una transacción entre usted y el mensajero, en la que no intervenimos.",
      "Si el punto de entrega está a más de 20 km de nuestra zona habitual (La Paz y El Alto), coordinaremos con usted las condiciones de la entrega antes de despachar.",
      "Envío por flota (otras ciudades): despachamos su pedido con una empresa de transporte y le enviamos la guía de envío. Usted lo recoge en la terminal de destino y paga allí el flete («por pagar»). Debe presentar su documento de identidad.",
      "Recojo en tienda: sin costo, de [COMPLETAR: días] de 9:00 a 17:00, en [COMPLETAR: dirección]. Presente su número de pedido y su documento de identidad.",
      "Usted debe estar disponible y atender el teléfono que nos dio, porque el mensajero puede llamarle.",
      "Plazo de entrega: [COMPLETAR].",
      "Si el pedido no puede entregarse por datos incorrectos o porque nadie lo recibe: [COMPLETAR].",
      "Daño o pérdida durante el transporte: [COMPLETAR: revisar con su abogado].",
    ],
  },
  {
    title: "Cambios, devoluciones y garantía",
    paragraphs: [
      "Si su producto llega dañado, incompleto o distinto al pedido, solicite un chat o una videollamada de soporte desde la página de su pedido y cuéntenos el motivo.",
      "Revisamos cada caso y, según el motivo, aprobamos el cambio o el reembolso. Los reembolsos se hacen por el mismo medio de pago, en un plazo de [COMPLETAR].",
      "Lo anterior se entiende sin perjuicio de los derechos que la normativa boliviana de protección al consumidor le reconoce.",
    ],
    items: [
      "Plazo para reclamar: [COMPLETAR].",
      "Productos que por su naturaleza no admiten devolución (por ejemplo, de salud o higiene abiertos): [COMPLETAR].",
    ],
  },
  {
    title: "Cancelaciones y reembolsos",
    paragraphs: [
      "Puede pedir la cancelación de su pedido mientras no haya sido enviado, escribiéndonos desde el chat de su pedido. Cuando cancelamos un pedido, los productos vuelven al inventario.",
      "Los reembolsos se hacen por el mismo medio de pago, en un plazo de [COMPLETAR].",
    ],
  },
  {
    title: "Calificaciones",
    paragraphs: [
      "Solo los clientes que compraron un producto pueden calificarlo. Podemos retirar calificaciones que incumplan la ley o estos términos.",
    ],
  },
  {
    title: "Soporte",
    paragraphs: [
      "Los pedidos pagados incluyen un chat de soporte y, cuando sea necesario, una videollamada. Las conversaciones se guardan para poder atender su caso.",
    ],
  },
  {
    title: "Propiedad intelectual",
    paragraphs: [
      `La marca ${BRAND_NAME}, el logotipo, los textos y el diseño de este sitio pertenecen a ${LEGAL_NAME} o a sus licenciantes. Las marcas de los productos pertenecen a sus respectivos dueños.`,
    ],
  },
  {
    title: "Limitación de responsabilidad",
    paragraphs: [
      "Hacemos lo posible para que el sitio funcione sin interrupciones, pero no garantizamos que esté siempre disponible. En la medida en que la ley lo permita, no respondemos por daños indirectos derivados del uso del sitio. [COMPLETAR: revisar con su abogado].",
    ],
  },
  {
    title: "Cambios en estos términos",
    paragraphs: [
      "Podemos actualizar estos términos. La fecha de arriba indica la última versión, y los pedidos ya realizados se rigen por los términos vigentes al momento de la compra.",
    ],
  },
  {
    title: "Ley aplicable",
    paragraphs: [
      "Estos términos se rigen por las leyes del Estado Plurinacional de Bolivia. Cualquier controversia se someterá a los tribunales de [COMPLETAR: ciudad].",
    ],
  },
];
