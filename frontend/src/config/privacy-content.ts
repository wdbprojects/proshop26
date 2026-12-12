import {
  CONTACT_EMAIL,
  LEGAL_NAME,
  LEGAL_NIT,
  LegalSection,
} from "@/config//legal";
import { BRAND_NAME } from "@/config/brand";

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    title: "Quién es responsable de sus datos",
    paragraphs: [
      `${LEGAL_NAME} (NIT ${LEGAL_NIT}), titular de ${BRAND_NAME}, es responsable del tratamiento de los datos descritos aquí. Para cualquier consulta escríbanos a ${CONTACT_EMAIL}.`,
    ],
  },
  {
    title: "Qué datos recopilamos",
    items: [
      "Cuenta: nombre, correo electrónico y contraseña (guardada cifrada). Si ingresa con Google, recibimos su nombre, correo y foto de perfil.",
      "Entrega: nombre completo, teléfono, departamento, zona, calle, referencias y, si usted lo comparte, su ubicación en el mapa.",
      "Compras: pedidos, productos, montos, estado de pago y de envío, calificaciones y productos guardados en favoritos.",
      "Soporte: los mensajes del chat de su pedido.",
      "Datos técnicos: dirección IP y datos del navegador en los registros del servidor, con fines de seguridad.",
      "Envío por flota: el nombre y el número de documento de identidad de quien recogerá el pedido en la terminal.",
      "Fotos de comprobantes de envío y de entrega, que pueden mostrar datos de la entrega. Solo las vemos nosotros y Ud., y se sirven con enlaces temporales.",
    ],
  },
  {
    title: "Para qué los usamos",
    items: [
      "Procesar y entregar sus pedidos.",
      "Enviarle correos sobre su cuenta y sus pedidos (verificación, confirmación, envío, recuperación de contraseña).",
      "Atenderle por el chat de soporte.",
      "Proteger el sitio y prevenir fraudes.",
      "Mejorar la tienda.",
    ],
    paragraphs: [
      "No vendemos sus datos. Hoy no enviamos correos de promociones; si algún día lo hacemos, le pediremos su consentimiento.",
    ],
  },
  {
    title: "Su ubicación",
    paragraphs: [
      "Solo guardamos su ubicación cuando usted pulsa «Usar mi ubicación actual» o marca un punto en el mapa. Se guarda en el pedido (para que el mensajero llegue) y en sus direcciones guardadas, y la ven usted y nuestro personal. Se comparte con el mensajero que lleva su pedido.",
      "El mapa y la búsqueda de lugares usan OpenStreetMap. Al cargar el mapa o buscar, su navegador contacta sus servidores, que ven su dirección IP y el texto buscado.",
    ],
  },
  {
    title: "Con quién compartimos datos",
    paragraphs: [
      "Usamos proveedores que tratan datos por nuestra cuenta, solo para prestar su servicio:",
    ],
    items: [
      "Pagos: Polar (tarjeta) y [COMPLETAR: nombre del banco] (QR bancario).",
      "Correo electrónico: Resend.",
      "Chat y videollamada de soporte: Stream.",
      "Imágenes de productos: ImageKit.",
      "Alojamiento del sitio: Vercel y Render.",
      "Inicio de sesión con Google: Google.",
      "Mapas: OpenStreetMap.",
      "Mensajería y transporte: la aplicación de mensajería o la empresa de transporte que lleve su pedido (reciben su nombre, teléfono y la ubicación o el destino).",
    ],
  },
  {
    title: "Cookies y almacenamiento",
    paragraphs: [
      "Usamos solo lo necesario para que el sitio funcione: una cookie de sesión (para mantenerle conectado), una cookie del carrito (para conservarlo si aún no inicia sesión) y una cookie con el estado de la barra lateral. Guardamos su preferencia de modo oscuro en el navegador.",
      "No usamos cookies de publicidad ni de seguimiento de terceros. [COMPLETAR: si activa un servicio de registro de errores como Sentry, menciónelo aquí].",
    ],
  },
  {
    title: "Cuánto tiempo conservamos sus datos",
    paragraphs: [
      "Conservamos los datos de su cuenta mientras la mantenga activa. Los datos de pedidos se conservan durante el tiempo que exijan las obligaciones legales y tributarias: [COMPLETAR].",
    ],
  },
  {
    title: "Sus derechos",
    paragraphs: [
      "Puede consultar y corregir su nombre y sus direcciones desde su panel. Para pedir una copia de sus datos, o la eliminación de su cuenta, escríbanos desde el correo con el que se registró. Algunos datos de pedidos pueden conservarse por obligación legal.",
    ],
  },
  {
    title: "Seguridad",
    paragraphs: [
      "Usamos conexiones cifradas (HTTPS), guardamos las contraseñas cifradas y limitamos el acceso a los datos al personal que lo necesita. Ningún sistema es completamente seguro, por lo que le recomendamos usar una contraseña única.",
    ],
  },
  {
    title: "Menores de edad",
    paragraphs: [
      "El sitio no está dirigido a menores de edad. Si cree que un menor nos dio sus datos, escríbanos para eliminarlos.",
    ],
  },
  {
    title: "Cambios en esta política",
    paragraphs: [
      "Podemos actualizar esta política. La fecha de arriba indica la última versión.",
    ],
  },
];
