import MerciaMark from "@/components/shared/mercia-mark";
import { buttonVariants } from "@/components/ui/button";
import { BRAND_NAME } from "@/config/brand";
import { routes } from "@/config/routes";
import { HeadphonesIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

const FooterMain = () => {
  return (
    <div className="bg-muted/20 z-50 h-auto w-full border-t px-4 py-6">
      <div className="container mx-auto">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="text-base-content flex items-center gap-2 font-semibold">
              <MerciaMark
                className="text-brand-orange h-6 w-auto"
                aria-hidden
              />
              {BRAND_NAME}
            </div>
            <p className="text-base-content/65 text-muted-foreground mt-3 text-sm leading-relaxed">
              Productos de tecnología, hogar, salud, mascotas, y más, con
              entrega a domicilio en La Paz y El Alto. Los productos pagados
              incluyen soporte por chat.
            </p>
          </div>

          <div>
            <h3 className="text-base-content/50 text-center text-xs font-semibold tracking-wider uppercase">
              Tienda
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href={routes.catalog}
                  className={`link link-hover text-base-content/80 w-full ${buttonVariants(
                    {
                      size: "sm",
                      variant: "ghost",
                    },
                  )}`}
                >
                  Catálogo
                </Link>
              </li>
              <li>
                <Link
                  href={routes.cart}
                  className={`link link-hover text-base-content/80 w-full ${buttonVariants(
                    {
                      size: "sm",
                      variant: "ghost",
                    },
                  )}`}
                >
                  Carrito
                </Link>
              </li>
              <li>
                <Link
                  href={routes.orders}
                  className={`link link-hover text-base-content/80 w-full ${buttonVariants(
                    {
                      size: "sm",
                      variant: "ghost",
                    },
                  )}`}
                >
                  Pedidos
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text text-xs font-semibold tracking-wider uppercase">
              Soporte
            </h3>
            <ul className="text-muted-foreground mt-3 space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <HeadphonesIcon
                  className="text-primary mt-0.5 size-5 shrink-0"
                  aria-hidden
                />
                <span>
                  Soporte por chat de su pedido después del pago; los enlaces de
                  videollamada se comparten en la conversación.
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-foreground text-xs font-semibold tracking-wider uppercase">
              Empresa
            </h3>
            <p className="text-muted-foreground mt-3 text-sm">
              Creado para quienes valoran la información clara, el despacho
              rápido y la atención humana cuando importa.
            </p>
          </div>
        </div>
        <div className="border-base-300 mt-10 space-y-4 border-t pt-6">
          <p className="text-muted-foreground text-center text-xs">
            © {new Date().getFullYear()} {BRAND_NAME} · Precios en bolivianos
            (Bs)
          </p>
        </div>
      </div>
    </div>
  );
};

export default FooterMain;
