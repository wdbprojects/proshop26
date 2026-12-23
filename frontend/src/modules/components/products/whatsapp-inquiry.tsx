import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { SITE_URL, WHATSAPP_NUMBER } from "@/config/site";
import { whatsappLink } from "@/lib/whatsapp";
import { MessageCircleIcon } from "lucide-react";

const WhatsAppInquiry = ({ name, slug }: { name: string; slug: string }) => {
  // no number configured, no button
  // if (!WHATSAPP_NUMBER) return null;

  const message = `Hola, me interesa «${name}». ¿Está disponible?\n${SITE_URL}${routes.productDetails(slug)}`;

  return (
    <a
      href={whatsappLink(WHATSAPP_NUMBER, message)}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonVariants({
        variant: "outline",
        size: "default",
        className: "mt-2 mb-2 w-full border border-green-500!",
      })}
    >
      <MessageCircleIcon className="size-4" aria-hidden />
      <span>Consultar por WhatsApp</span>
    </a>
  );
};

export default WhatsAppInquiry;
