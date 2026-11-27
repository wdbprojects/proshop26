import { Alert, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangleIcon } from "lucide-react";

const TabChatUnpaid = () => {
  return (
    <Card>
      <CardContent className="text-muted-foreground text-sm">
        <Alert className="mx-auto max-w-md border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
          <AlertTriangleIcon />
          <AlertTitle>Este pedido aún no está pagado</AlertTitle>
          <p className="">
            El soporte se habilita cuando el pedido se marca como{" "}
            <strong>pagado</strong> (al confirmarse el pago).
          </p>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default TabChatUnpaid;
