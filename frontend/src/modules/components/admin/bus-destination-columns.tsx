"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IAdminBusDestination } from "@/config/type-schemas";
import { ColumnDef } from "@tanstack/react-table";
import { PencilIcon, Trash2Icon } from "lucide-react";

type Actions = {
  onEdit: (destination: IAdminBusDestination) => void;
  onToggle: (destination: IAdminBusDestination) => void;
  onDelete: (destination: IAdminBusDestination) => void;
  busy: boolean;
};

export const getBusDestinationColumns = ({
  onEdit,
  onToggle,
  onDelete,
  busy,
}: Actions): ColumnDef<IAdminBusDestination>[] => [
  { accessorKey: "carrier", header: "Empresa" },
  {
    id: "destination",
    header: "Destino",
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.city}</div>
        <div className="text-muted-foreground text-xs">
          {row.original.department}
        </div>
      </div>
    ),
  },
  { accessorKey: "terminal", header: "Terminal" },
  {
    accessorKey: "active",
    header: "Estado",
    cell: ({ row }) => {
      return (
        <Badge variant={row.original.active ? "default" : "secondary"}>
          {row.original.active ? "Active" : "Inactive"}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const destination = row.original;
      return (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onEdit(destination)}
          >
            <PencilIcon className="size-3.5" />
            <span>Editar</span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => onToggle(destination)}
          >
            {destination.active ? "Desactivar" : "Activar"}
          </Button>
          <Button
            size="sm"
            variant="destructive"
            aria-label="Eliminar destino"
            onClick={() => onDelete(destination)}
          >
            <Trash2Icon className="size-3.5" />
          </Button>
        </div>
      );
    },
  },
];

export default getBusDestinationColumns;
