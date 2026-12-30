"use client";

import { apiFetch } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ManagedHeroSlidesResponse } from "@/config/type-schemas";
import { toast } from "@/components/ui/toast";
import { HeroSlidePayload } from "@/schemas/hero-slide-schemas";

const BASE = "/api/hero-slides/manage";

export const useManageHeroSlides = () => {
  return useQuery<ManagedHeroSlidesResponse>({
    queryKey: ["hero-slides", "manage"],
    queryFn: () => {
      return apiFetch<ManagedHeroSlidesResponse>(BASE, { method: "GET" });
    },
  });
};

export const useHeroSlideActions = () => {
  const queryClient = useQueryClient();

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["hero-slides"] });
  };
  const onError = (err: Error) => {
    toast.add({ type: "error", title: "Error", description: err.message });
  };
  const save = useMutation({
    mutationFn: ({ id, values }: { id?: string; values: HeroSlidePayload }) => {
      return apiFetch(id ? `${BASE}/${id}` : BASE, {
        method: id ? "PUT" : "POST",
        body: values,
      });
    },
    onSuccess: () => {
      refresh();
      toast.add({ type: "success", title: "Anuncio guardado" });
    },
    onError: onError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => {
      return apiFetch(`${BASE}/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      refresh();
      toast.add({ type: "success", title: "Anuncio eliminado" });
    },
    onError: onError,
  });

  return { save, remove };
};
