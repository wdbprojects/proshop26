"use client";

import FormTextField from "@/components/shared/form-text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
  FieldDescription,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { DEPARTMENTS } from "@/config/departments";
import { IAdminBusDestination } from "@/config/type-schemas";
import { useBusDestinationActions } from "@/hooks/use-admin-bus-destinations";
import {
  busDestinationFormSchema,
  BusDestinationFormValues,
  emptyBusDestination,
  toBusFormValues,
} from "@/schemas/bus-destination-schema";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

const DestinationForm = ({
  destination,
  onDone,
}: {
  destination?: IAdminBusDestination;
  onDone: () => void;
}) => {
  const { create, update } = useBusDestinationActions();
  const { control, handleSubmit } = useForm<BusDestinationFormValues>({
    resolver: zodResolver(busDestinationFormSchema),
    defaultValues: destination
      ? toBusFormValues(destination)
      : emptyBusDestination,
  });
  const pending = create.isPending || update.isPending;

  const onSubmit = (values: BusDestinationFormValues) => {
    if (destination) {
      update.mutate({ id: destination.id, values }, { onSuccess: onDone });
    } else {
      create.mutate(values, { onSuccess: onDone });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <FormTextField
          control={control}
          name="carrier"
          label="Empresa de transporte"
          placeholder="El Dorado"
        />
        <Controller
          control={control}
          name="department"
          render={({ field, fieldState }) => {
            return (
              <Field className="gap-2" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="bus-department">
                  Departamento de destino
                </FieldLabel>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={(value) => field.onChange(value ?? "")}
                >
                  <SelectTrigger
                    id="bus-department"
                    className="w-full"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Seleccione un departamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((department) => {
                      return (
                        <SelectItem key={department} value={department}>
                          {department}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <FieldError
                  errors={[fieldState.error]}
                  className="text-xs italic"
                />
              </Field>
            );
          }}
        />

        <FormTextField
          control={control}
          name="city"
          label="Ciudad o localidad de destino"
          placeholder="Cochabamba"
        />

        <FormTextField
          control={control}
          name="terminal"
          label="Terminal donde se recoge"
          placeholder="Terminal de Buses de Cochabamba"
        />

        <FormTextField
          control={control}
          name="notes"
          label="Notas (opcional)"
          placeholder="Se muestran al cliente al elegir este destino. Por ejemplo, el horario de la oficina de encomiendas."
        />

        <Controller
          control={control}
          name="active"
          render={({ field }) => {
            return (
              <Field
                orientation="horizontal"
                className="flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <FieldTitle>Activo</FieldTitle>
                  <FieldDescription>
                    Los destinos inactivos no se ofrecen en la compra{" "}
                  </FieldDescription>
                </div>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </Field>
            );
          }}
        />
      </FieldGroup>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner />}
          <span>{destination ? "Guardar cambios" : "Crear destino"}</span>
        </Button>
      </div>
    </form>
  );
};

const BusDestinationDialog = ({
  open,
  onOpenChange,
  destination,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  destination?: IAdminBusDestination;
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {destination ? "Editar destino" : "Nuevo destino"}
          </DialogTitle>
          <DialogDescription>
            Los clientes de otras ciudades eligen entre estos destinos al pagar.
          </DialogDescription>
        </DialogHeader>
        <DestinationForm
          destination={destination}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default BusDestinationDialog;
