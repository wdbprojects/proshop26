import LegalPage from "@/components/shared/legal-page";
import { BRAND_NAME } from "@/config/brand";
import { TERMS_SECTIONS } from "@/config/terms-content";

const TermsPageMain = () => {
  return (
    <LegalPage
      title="Términos y condiciones"
      intro={`Al crear una cuenta o hacer un pedido en ${BRAND_NAME}, Ud. acepta estos términos. Léalos con calma y, si tiene dudas, escríbanos antes de comprar.`}
      sections={TERMS_SECTIONS}
    />
  );
};

export default TermsPageMain;
