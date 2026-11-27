import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import Link from "next/link";

const AboutPage = () => {
  return (
    <div className="p-4">
      <h1>About Page</h1>
      <Button>Testing ShadCN</Button>
      <Button variant="outline" size="sm">
        <Link href={routes.home}>Inicio</Link>
      </Button>
      <Button variant="outline" size="sm">
        <Link href={routes.dashboard}>Panel</Link>
      </Button>
    </div>
  );
};

export default AboutPage;
