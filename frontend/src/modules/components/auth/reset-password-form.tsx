"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { routes } from "@/config/routes";
import { apiFetch } from "@/lib/api";
import {
  resetPasswordSchema,
  ResetPasswordSchemaType,
} from "@/schemas/auth-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "@/components/ui/toast";
import PasswordInput from "@/components/ui/password-input";

const ResetPasswordForm = () => {
  const router = useRouter();
  const token = useSearchParams().get("token");

  const {
    control,
    handleSubmit,
    trigger,
    getValues,
    formState: { isValid },
  } = useForm<ResetPasswordSchemaType>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: { password: "", confirmPassword: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: ResetPasswordSchemaType) => {
      return apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: {
          token: token,
          password: values.password,
          confirmPassword: values.confirmPassword,
        },
      });
    },
    onSuccess: () => {
      toast.add({
        type: "success",
        title: "Contraseña actualizada. Inicie sesión.",
      });
      router.push(routes.login);
    },
    onError: (error: Error) =>
      toast.add({ type: "error", title: error.message }),
  });

  if (!token) {
    return (
      <Card className="w-full max-w-sm">
        <CardContent className="space-y-3 p-6 text-center">
          <h1 className="text-xl font-bold">Enlace no válido</h1>
          <p className="text-muted-foreground text-sm">
            Este enlace de restablecimiento está incompleto
          </p>
          <Link href={routes.forgotPassword} className="text-sm underline">
            Solicitar un nuevo enlace
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="p-6">
        <form
          onSubmit={handleSubmit((values) => {
            return mutation.mutate(values);
          })}
          className="space-y-4"
        >
          <div className="space-y-1 text-center">
            <h1 className="text-xl font-bold">Elija una nueva contraseña</h1>
            <p className="text-muted-foreground text-sm">
              Mínimo 8 caracteres, con al menos una letra y un número.
            </p>
          </div>
          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => {
              return (
                <Field className="gap-2">
                  <FieldLabel htmlFor="rp-password">
                    Nueva contraseña
                  </FieldLabel>
                  <PasswordInput
                    id="rp-password"
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      if (getValues("confirmPassword")) {
                        void trigger("confirmPassword");
                      }
                    }}
                  />
                  <FieldError
                    errors={[fieldState.error]}
                    className="text-xs italic"
                  />
                </Field>
              );
            }}
          />
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field, fieldState }) => {
              return (
                <Field className="gap-2">
                  <FieldLabel htmlFor="rp-confirm">
                    Confirmar contraseña
                  </FieldLabel>
                  <PasswordInput
                    id="rp-confirm"
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  <FieldError
                    errors={[fieldState.error]}
                    className="text-xs italic"
                  />
                </Field>
              );
            }}
          />
          <Button
            type="submit"
            className="w-full"
            disabled={mutation.isPending || !isValid}
          >
            {mutation.isPending ? <Spinner /> : null}
            <span>Actualizar contraseña</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ResetPasswordForm;
