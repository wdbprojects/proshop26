import { z } from "zod";

export const passwordRule = z
  .string()
  .min(8, { message: "La contraseña debe tener al menos 8 caracteres" })
  .max(128, { message: "La contraseña no puede superar los 128 caracteres" })
  .regex(/\p{L}/u, { message: "Incluya al menos una letra" })
  .regex(/\d/, { message: "Incluya al menos un número" });

export const registerSchema = z
  .object({
    name: z.string().nonempty({ message: "El nombre es obligatorio" }),
    email: z.email({ message: "Ingrese un correo electrónico válido" }),
    password: passwordRule,
    confirmPassword: z.string(),
  })
  .refine(
    (data) => {
      return data.password === data.confirmPassword;
    },
    { message: "Las contraseñas no coinciden", path: ["confirmPassword"] },
  );
export type RegisterSchemaType = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.email({ message: "Ingrese un correo electrónico válido" }),
});
export type ForgotPasswordSchemaType = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: passwordRule,
    confirmPassword: z.string().min(1, { message: "Confirme su contraseña" }),
  })
  .refine(
    (data) => {
      return data.password === data.confirmPassword;
    },
    { message: "Las contraseñas no coinciden", path: ["confirmPassword"] },
  );

export type ResetPasswordSchemaType = z.infer<typeof resetPasswordSchema>;

export const loginSchema = z.object({
  email: z.email({ message: "Ingrese un correo electrónico válido" }),
  password: z.string().nonempty({ message: "La contraseña es obligatoria" }),
});
export type LoginSchemaType = z.infer<typeof loginSchema>;

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "El nombre es obligatorio" })
    .max(100, { message: "El nombre es demasiado largo" }),
});
export type ProfileSchemaType = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { message: "La contraseña es obligatoria" }),
    newPassword: passwordRule,
    confirmPassword: z.string(),
  })
  .refine(
    (data) => {
      return data.newPassword !== data.confirmPassword;
    },
    {
      message: "Las contraseñas no coinciden",
      path: ["confirmPassword"],
    },
  )
  .refine(
    (data) => {
      return data.newPassword !== data.currentPassword;
    },
    {
      message: "La nueva contraseña debe ser distinta a la actual",
      path: ["newPassword"],
    },
  );
export type ChangePasswordSchemaType = z.infer<typeof changePasswordSchema>;
