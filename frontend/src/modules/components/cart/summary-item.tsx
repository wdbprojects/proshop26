import { IK_PRESETS, imageKitOptimizedUrl } from "@/lib/image-kit-url";
import { formatPrice } from "@/lib/utils";
import { ICartItemHydrated } from "@/types/cart";
import Image from "next/image";

const SummaryItem = ({ item }: { item: ICartItemHydrated }) => {
  return (
    <li className="flex items-center gap-4">
      <div className="relative shrink-0">
        {item.image ? (
          <Image
            src={imageKitOptimizedUrl(item.image, IK_PRESETS.cartThumb)}
            alt=""
            width={IK_PRESETS.cartThumb.w}
            height={IK_PRESETS.cartThumb.h}
            loading="lazy"
            decoding="async"
            className="size-10 rounded-md border bg-white object-contain"
          />
        ) : (
          <div className="bg-muted size-14 rounded-md" />
        )}
        <span
          aria-label={`Cantidad: ${item.quantity}`}
          className="bg-foreground text-background absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full text-[11px] font-medium tabular-nums"
        >
          {item.quantity}
        </span>
      </div>
      <p className="line-clamp-2 min-w-0 flex-1 text-sm">{item.name}</p>
      <span className="text-sm font-medium tabular-nums">
        {formatPrice(item.priceCents * item.quantity, item.currency)}
      </span>
    </li>
  );
};

export default SummaryItem;
