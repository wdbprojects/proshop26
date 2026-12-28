import { DELIVERY_SHORT, ONLINE_DISCOUNT_PERCENT } from "@/config/store";
import { QrCodeIcon, TruckIcon } from "lucide-react";

const PromoBar = () => {
  return (
    <div>
      <div className="border-b bg-orange-50 dark:bg-orange-950/40">
        <div className="container mx-auto flex min-h-7 items-center justify-center gap-4 px-3 py-1.5 text-center text-xs sm:text-sm">
          <p className="flex items-center gap-2">
            <QrCodeIcon className="text-primary size-4 shrink-0" aria-hidden />
            <span>
              <strong>{ONLINE_DISCOUNT_PERCENT}% de descuento</strong> pagando
              en línea con QR o tarjeta
            </span>
          </p>
          <span aria-hidden className="bg-border hidden h-4 w-px md:block" />
          <p className="hidden items-center gap-2 md:flex">
            <TruckIcon className="text-primary size-4 shrink-0" />
            <span>{DELIVERY_SHORT}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PromoBar;
