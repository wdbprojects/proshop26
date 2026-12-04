import { Metadata } from "next";
import { BRAND_NAME } from "@/config/brand";
import LegalPage from "@/components/shared/legal-page";
import { ABOUT_SECTIONS } from "@/config/about-content";

export const metadata: Metadata = {
  title: `Acerca de ${BRAND_NAME}`,
};

const AboutPageMain = () => {
  return (
    <LegalPage
      title={`Acerca de ${BRAND_NAME}`}
      sections={ABOUT_SECTIONS}
      showDate={false}
    />
  );
};

export default AboutPageMain;
