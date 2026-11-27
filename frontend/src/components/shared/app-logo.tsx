import Link from "next/link";
import { routes } from "@/config/routes";
import { BRAND_NAME, BRAND_SHORT, BRAND_SUFFIX } from "@/config/brand";
import MerciaMark from "@/components/shared/mercia-mark";

const AppLogo = () => {
  return (
    <Link
      href={routes.home}
      aria-label={`${BRAND_NAME}, ir al inicio`}
      className="flex shrink-0 items-start justify-end gap-2"
    >
      <MerciaMark className="text-brand-orange h-6 w-auto" />
      <span className="flex flex-col leading-none">
        <span className="text-foreground text-xl font-extrabold tracking-tight uppercase">
          {BRAND_SHORT}
        </span>
        <span className="text-foreground/70 mt-0 flex items-center gap-1 text-[0.55rem] font-semibold tracking-[0.35em] uppercase">
          <span aria-hidden className="bg-brand-orange h-px w-2" />
          {BRAND_SUFFIX}
          <span aria-hidden className="bg-brand-orange h-px w-2" />
        </span>
      </span>
    </Link>
  );
};

export default AppLogo;
