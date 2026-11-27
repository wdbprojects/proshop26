import z from "zod";
import { passwordSchema } from "./auth.validators";

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio").max(100),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "La contraseña actual es obligatoria"),
    newPassword: passwordSchema,
  })
  .refine((data) => {
    return (
      data.newPassword !== data.currentPassword,
      {
        message: "La nueva contraseña debe ser distinta de la actual",
        path: ["newPassword"],
      }
    );
  });
