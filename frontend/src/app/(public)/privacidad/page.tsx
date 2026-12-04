import LegalPage from "@/components/shared/legal-page";
import { PRIVACY_SECTIONS } from "@/config/privacy-content";
import React from "react";

const PrivacyPageMain = () => {
  return (
    <LegalPage
      title="Política de privacidad"
      intro="Aquí explicamos qué datos suyos guardamos, para qué los usamos y con quién los compartimos"
      sections={PRIVACY_SECTIONS}
    />
  );
};

export default PrivacyPageMain;
