import { SHOW_PROMO_BAR } from "@/config/store";
import { LayoutPropsMain } from "@/config/types";
import FooterMain from "@/modules/components/layout/footer-main";
import SiteHeader from "@/modules/components/layout/site-header";

const SingleProductcLayout = ({ children }: LayoutPropsMain) => {
  return (
    <div className="flex min-h-svh flex-col pt-0">
      <SiteHeader promo={SHOW_PROMO_BAR} />
      <main className="container mx-auto flex-1">{children}</main>
      <FooterMain />
    </div>
  );
};

export default SingleProductcLayout;
