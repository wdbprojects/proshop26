"use client";

import { toast } from "@/components/ui/toast";
import { ProfileResponse } from "@/config/type-schemas";
import { apiFetch } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useProfile = () => {
  return useQuery<ProfileResponse>({
    queryKey: ["profile"],
    queryFn: () => apiFetch<ProfileResponse>("/api/profile", { method: "GET" }),
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: { name: string }) => {
      return apiFetch("/api/profile", { method: "PATCH", body: values });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      // the sidebar and headers read the name from the session cache
      queryClient.invalidateQueries({ queryKey: ["session"] });
      toast.add({ type: "success", title: "Perfil actualizado" });
    },
    onError: (err: Error) => {
      toast.add({
        type: "error",
        title: "Error",
        description: err.message || "No se pudo actualizar su perfil",
      });
    },
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: (values: { currentPassword: string; newPassword: string }) => {
      return apiFetch("/api/profile/change-password", {
        method: "POST",
        body: values,
      });
    },
    onSuccess: () => {
      toast.add({
        type: "success",
        title: "Contraseña actualizada",
        description: "Se cerró la sesión en sus otros dispositivos.",
      });
    },
    onError: (err: Error) => {
      toast.add({
        type: "error",
        title: "Error",
        description: err.message || "No se pudo cambiar la contraseña.",
      });
    },
  });
};
