import RoleGuard from "@/components/shared/role-guard";
import HeroSlidesPage from "@/modules/presentation/hero/hero-slides-page";

const HeroSlidesPageMain = () => {
  return (
    <RoleGuard allow={["admin", "support"]}>
      <HeroSlidesPage />
    </RoleGuard>
  );
};

export default HeroSlidesPageMain;
