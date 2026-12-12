"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import FormTextField from "@/components/shared/form-text-field";
import { busFormSchema, BusFormValues } from "@/schemas/delivery-schemas";
import { IBusDestination } from "@/config/type-schemas";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const destinationLabel = (destination: IBusDestination) => {
  return `${destination.city} (${destination.department}) · ${destination.carrier}`;
};

const BusForm = ({
  destinations,
  onSubmit,
}: {
  destinations: IBusDestination[];
  onSubmit: (values: BusFormValues) => void;
}) => {
  const { control, handleSubmit, setValue, getValues, watch } =
    useForm<BusFormValues>({
      resolver: zodResolver(busFormSchema),
      defaultValues: {
        fullName: "",
        phone: "",
        destinationId: "",
        receiverName: "",
        receiverCi: "",
      },
    });

  const selected = destinations.find((destination) => {
    return destination.id === watch("destinationId");
  });

  return (
    <form id="shipping-form" onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <FormTextField
          control={control}
          name="fullName"
          label="Su nombre completo"
          autoComplete="name"
        />
        <FormTextField
          control={control}
          name="phone"
          label="Su teléfono"
          placeholder="+591 7xxxxxxx"
          type="tel"
          autoComplete="tel"
        />
        <Controller
          control={control}
          name="destinationId"
          render={({ field, fieldState }) => {
            return (
              <Field className="gap-2" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="bus-destination">Destino</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={(value) => {
                    return field.onChange(value ?? "");
                  }}
                >
                  <SelectTrigger
                    id="bus-destination"
                    className="w-full"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Seleccione un destino">
                      {selected ? destinationLabel(selected) : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {destinations.map((destination) => {
                      return (
                        <SelectItem key={destination.id} value={destination.id}>
                          {destinationLabel(destination)}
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

        {selected && (
          <div className="bg-muted space-y-1 rounded-2xl px-3 py-2 text-sm">
            <p>
              <span className="font-medium">Terminal</span> {selected.terminal}
            </p>
            {selected.notes && (
              <p className="text-muted-foreground text-xs">{selected.notes}</p>
            )}
            <p className="text-muted-foreground text-xs">
              El flete lo paga Ud. en la terminal al recoger el pedido.{" "}
            </p>
          </div>
        )}

        <div className="space-y-1 border-t pt-4">
          <p className="font-medium">¿Quién recogerá el pedido?</p>
          <p className="text-muted-foreground text-xs">
            Puede ser Ud. u otra persona de su confianza. Quien recoja debe
            presentar su documento de identidad en la terminal.
          </p>
        </div>
        <FormTextField
          control={control}
          name="receiverName"
          label="Nombre de quien recoje"
        />
        <Button
          type="button"
          variant="link"
          size="xs"
          className="-mt-2 w-fit px-0"
          onClick={() =>
            setValue("receiverName", getValues("fullName"), {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
        >
          Usar mi nombre
        </Button>
        <FormTextField
          control={control}
          name="receiverCi"
          label="Número de documento de identidad (CI)"
        />
      </FieldGroup>
    </form>
  );
};

export default BusForm;
