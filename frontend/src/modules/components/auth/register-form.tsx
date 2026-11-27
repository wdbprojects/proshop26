"use client";

import { ComponentProps, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterSchemaType } from "@/schemas/auth-schemas";
import Image from "next/image";
import Link from "next/link";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FilePen, Loader2, MailCheckIcon } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { API_BASE, apiFetch } from "@/lib/api";
import GoogleButton from "./google-button";

/* Register Mutation Function */
const registerUser = async (data: RegisterSchemaType) => {
  const response = await fetch(`${API_BASE}/api/auth/sign-up/email`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        result.error ||
        "No se pudo crear la cuenta. Inténtelo más tarde.",
    );
  }
  return result;
};

const RegisterForm = ({ className, ...props }: ComponentProps<"div">) => {
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const form = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });
  const { handleSubmit, control, reset } = form;

  // TanStack Query Mutation
  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (_data, variables) => {
      reset();
      setRegisteredEmail(variables.email);
    },
    onError: (error: Error) => {
      toast.add({ type: "error", title: error.message });
    },
  });

  const resendMutation = useMutation({
    mutationFn: (email: string) => {
      return apiFetch("/api/auth/resend-verification", {
        method: "POST",
        body: { email },
      });
    },
    onSuccess: () => {
      toast.add({ type: "success", title: "Correo de verificación enviado" });
    },
    onError: (error: Error) => {
      toast.add({ type: "error", title: "Error", description: error.message });
    },
  });

  const onSubmit = (data: RegisterSchemaType) => {
    registerMutation.mutate(data);
  };

  if (registeredEmail) {
    return (
      <Card className="mx-auto w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <MailCheckIcon className="text-primary size-12" />
          <h1 className="text-2xl font-bold">Revise su correo</h1>
          <p className="text-muted-foreground text-sm">
            Enviamos un enlace de verificación a{" "}
            <strong className="text-foreground">{registeredEmail}</strong>. Haga
            clic en él para activar su cuenta y luego inicie sesión.
          </p>
          <Button
            variant="outline"
            disabled={resendMutation.isPending}
            onClick={() => resendMutation.mutate(registeredEmail)}
          >
            Reenviar correo
          </Button>
          <Link href={routes.login} className="text-sm underline">
            Ir a iniciar sesión
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          {/* LEFT SIDE */}
          <form
            id="register-user"
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 md:p-8"
          >
            <FieldGroup className="gap-4">
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Cree su cuenta</h1>
                <p className="text-muted-foreground text-sm text-balance">
                  Complete el formulario para crear su cuenta
                </p>
              </div>

              {/* FULL NAME */}
              <Controller
                control={control}
                name="name"
                render={({ field, fieldState }) => {
                  return (
                    <Field className="gap-2">
                      <FieldLabel htmlFor="name">Nombre completo</FieldLabel>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Juán Pérez"
                        autoComplete="off"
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

              {/* EMAIL */}
              <Controller
                control={control}
                name="email"
                render={({ field, fieldState }) => {
                  return (
                    <Field className="gap-2">
                      <FieldLabel htmlFor="email">
                        Correo electrónico
                      </FieldLabel>
                      <Input
                        id="email"
                        type="text"
                        placeholder="correo@ejemplo.com"
                        autoComplete="off"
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

              {/* PASSWORD */}
              <Field>
                <Field className="grid grid-cols-2 gap-2">
                  {/* PASSWORD */}
                  <Controller
                    control={control}
                    name="password"
                    render={({ field, fieldState }) => {
                      return (
                        <Field className="gap-2">
                          <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                          <Input
                            id="password"
                            type="password"
                            placeholder="Su contraseña"
                            autoComplete="off"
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
                  {/* CONFIRM PASSWORD */}
                  <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field, fieldState }) => {
                      return (
                        <Field className="gap-2">
                          <FieldLabel htmlFor="confirmPassword">
                            Confirmar contraseña
                          </FieldLabel>
                          <Input
                            id="confirmPassword"
                            type="password"
                            placeholder="Repita su contraseña"
                            autoComplete="off"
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
                </Field>
                <FieldDescription className="mt-0 pt-0 text-xs">
                  Mínimo 8 caracteres, con al menos una letra y un número
                </FieldDescription>
              </Field>

              {/* ACTION BUTTONS */}
              <FieldGroup className="mt-4 flex w-full flex-col items-center justify-between gap-0!">
                <Button
                  variant="default"
                  size="default"
                  className="w-full"
                  type="submit"
                  form="register-user"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>Procesando...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <FilePen className="size-3.5" />
                      <span className="font-semibold">Registrarse</span>
                    </div>
                  )}
                </Button>
                <div className="flex w-full justify-end">
                  <Button
                    size="sm"
                    className="text-xs"
                    type="button"
                    variant="link"
                    disabled={registerMutation.isPending}
                    onClick={() => {
                      reset();
                    }}
                  >
                    Limpiar formulario
                  </Button>
                </div>
              </FieldGroup>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                o continúe con
              </FieldSeparator>
              <Field className="my-4 grid grid-cols-2 gap-4">
                <GoogleButton />
                <Button variant="outline" type="button">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="sr-only">Continuar con Facebook</span>
                </Button>
              </Field>
              <FieldDescription className="text-center">
                ¿Ya tiene una cuenta?
                <Button variant="link" size="sm">
                  <Link href={routes.login} className="font-semibold">
                    Iniciar sesión
                  </Link>
                </Button>
              </FieldDescription>
            </FieldGroup>
          </form>
          {/* RIGHT SIDE */}
          <div className="bg-muted relative hidden md:block">
            <Image
              src="/register-bg.jpg"
              width={1000}
              height={1000}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              placeholder="blur"
              blurDataURL="/placeholder.svg"
            />
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        Al continuar, Ud. acepta nuestros{" "}
        <Link href="#">Términos de Servicio</Link> y{" "}
        <Link href="#">Política de Privacidad</Link>.
      </FieldDescription>
    </div>
  );
};

export default RegisterForm;
