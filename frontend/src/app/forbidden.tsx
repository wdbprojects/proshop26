import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="flex grow items-center justify-center px-4 text-center">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">403 - Acceso denegado</h1>
          <p className="text-muted-foreground">
            Usted no tiene acceso a esta página
          </p>
        </div>
        <div>
          <Button render={<Link href={routes.home}>Ir al inicio</Link>} />
        </div>
      </div>
    </main>
  );
}
