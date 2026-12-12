"use client";

import { Control, Controller, FieldValues, Path } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const FormTextField = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = "text",
  autoComplete = "off",
  description,
}: {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  description?: string;
}) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        return (
          <Field className="gap-2" data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`f-${name}`}>{label}</FieldLabel>
            <Input
              id={`f-${name}`}
              name={field.name}
              ref={field.ref}
              type={type}
              placeholder={placeholder}
              autoComplete={autoComplete}
              aria-invalid={fieldState.invalid}
              value={(field.value as string | undefined) ?? ""}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
            {description && <FieldDescription>{description}</FieldDescription>}
            <FieldError
              errors={[fieldState.error]}
              className="text-xs italic"
            />
          </Field>
        );
      }}
    />
  );
};

export default FormTextField;
