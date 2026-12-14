import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { routes } from "@/config/routes";
import { FolderCode } from "lucide-react";
import Link from "next/link";

const LoadingPage = async () => {
  return (
    <Empty className="flex min-h-svh flex-col items-center justify-center">
      <EmptyHeader className="space-y-4">
        <EmptyMedia variant="icon" className="mb-4">
          <FolderCode />
        </EmptyMedia>
        <EmptyTitle className="text-2xl">404: Página no encontrada</EmptyTitle>
        <EmptyDescription className="text-base">
          Esta página no existe o fue movida. Volvamos al inicio.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="mt-4 flex-row justify-center gap-2">
        <Button>
          <Link href={routes.home}>Volver al inicio</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
};

export default LoadingPage;
