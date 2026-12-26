import z from "zod";

/* Better auth only enforces length, so the letter/number rule lives here */
export const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(128, "La contraseña no puede superar los 128 caracteres")
  .regex(/\p{L}/u, "La contraseña debe incluir al menos una letra")
  .regex(/\d/, "La contraseña debe incluir al menos un número");

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio").max(100),
  email: z.email("Ingrese un correo electrónico válido"),
  password: passwordSchema,
});

export const emailOnlySchema = z.object({
  email: z.email("Ingrese un correo electrónico válido"),
});

export const tokenSchema = z.object({
  token: z.string().min(1, "Falta el token"),
});

export const resetPasswordSchema = tokenSchema
  .extend({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(
    (data) => {
      return data.password === data.confirmPassword;
    },
    { message: "Las contraseñas no coinciden", path: ["confirmPassword"] },
  );
