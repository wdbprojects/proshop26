"use client";

import { useState } from "react";
import {
  useAdminBusDestinations,
  useBusDestinationActions,
} from "@/hooks/use-admin-bus-destinations";
import { IAdminBusDestination } from "@/config/type-schemas";
import getBusDestinationColumns from "@/modules/components/admin/bus-destination-columns";
import ErrorCard from "@/components/shared/error-card";
import { BusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable } from "@/modules/components/admin/products-table";
import BusDestinationDialog from "@/modules/components/admin/bus-destination-dialog";
import ConfirmDialog from "@/components/shared/confirm-dialog";

const AdminBusDestinationsPage = () => {
  const { data, isLoading, isError } = useAdminBusDestinations();
  const { update, remove } = useBusDestinationActions();
  const [dialog, setDialog] = useState<{
    open: boolean;
    destination?: IAdminBusDestination;
  }>({ open: false });
  const [deleting, setDeleting] = useState<IAdminBusDestination | null>(null);

  const columns = getBusDestinationColumns({
    onEdit: (destination) =>
      setDialog({ open: true, destination: destination }),
    onToggle: (destination) => {
      return update.mutate({
        id: destination.id,
        values: { active: !destination.active },
      });
    },
    onDelete: setDeleting,
    busy: update.isPending,
  });

  if (isError) return <ErrorCard />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <BusIcon className="text-primary size-7" />
            <span>Destinos de flota</span>
          </h1>
          <p className="text-muted-foreground text-sm">
            Ciudades a las que enviamos por flota y la terminal donde se recoge.
          </p>
        </div>
        <Button onClick={() => setDialog({ open: true })}>
          <PlusIcon className="size-4" />
          <span>Nuevo destino</span>
        </Button>
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((item) => {
            return <Skeleton key={item} className="h-12 w-full" />;
          })}
        </div>
      ) : (
        <DataTable columns={columns} data={data?.destinations ?? []} />
      )}

      <BusDestinationDialog
        open={dialog.open}
        destination={dialog.destination}
        onOpenChange={(open) => {
          return setDialog((prev) => {
            return { ...prev, open: open };
          });
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="¿Eliminar este destino?"
        description={`Los pedidos que ya usaron «${deleting?.city ?? ""}» conservan sus datos de envío. Si solo quiere dejar de ofrecerlo, desactívelo.`}
        confirmLabel="Eliminar"
        pending={remove.isPending}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
};

export default AdminBusDestinationsPage;
