"use client";

import { useForm } from "react-hook-form";
import { pickupFormSchema, PickupFormValues } from "@/schemas/delivery-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { FieldGroup } from "@/components/ui/field";
import FormTextField from "@/components/shared/form-text-field";

const PickupForm = ({
  pickup,
  onSubmit,
}: {
  pickup: { days: string; hours: string; address: string };
  onSubmit: (values: PickupFormValues) => void;
}) => {
  const { control, handleSubmit } = useForm<PickupFormValues>({
    resolver: zodResolver(pickupFormSchema),
    defaultValues: { fullName: "", phone: "" },
  });

  return (
    <form id="shipping-form" onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <div className="bg-muted space-y-1 rounded-2xl px-3 py-2 text-sm">
          <p>
            <span className="font-medium">Dirección:</span> {pickup.address}
          </p>
          <p>
            <span className="font-medium">Horario:</span> {pickup.days},{" "}
            {pickup.hours}
          </p>
          <p className="text-muted-foreground text-xs">
            Cuando su pedido esté listo, le avisaremos por correo. Presente su
            número de pedido y su documento de identidad.
          </p>
        </div>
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
          autoComplete="tel"
        />
      </FieldGroup>
    </form>
  );
};

export default PickupForm;
