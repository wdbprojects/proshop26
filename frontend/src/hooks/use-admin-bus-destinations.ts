"use client";

import { toast } from "@/components/ui/toast";
import { AdminBusDestinationsResponse } from "@/config/type-schemas";
import { apiFetch } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const ADMIN_BUS_KEY = ["admin", "bus-destinations"];

export type BusDestinationPayload = {
  carrier: string;
  department: string;
  city: string;
  terminal: string;
  notes: string;
  active: boolean;
};

export const useAdminBusDestinations = () => {
  return useQuery<AdminBusDestinationsResponse>({
    queryKey: ADMIN_BUS_KEY,
    queryFn: () => {
      return apiFetch<AdminBusDestinationsResponse>(
        "/api/admin/bus-destinations",
        { method: "GET" },
      );
    },
  });
};

export const useBusDestinationActions = () => {
  const queryClient = useQueryClient();

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ADMIN_BUS_KEY });
    // checkout reads the active destinations from this query
    queryClient.invalidateQueries({ queryKey: ["delivery", "options"] });
  };

  const onError = (err: Error) => {
    toast.add({
      type: "error",
      title: "Error",
      description: err.message || "Algo salió mal",
    });
  };

  const create = useMutation({
    mutationFn: (values: BusDestinationPayload) => {
      return apiFetch("/api/admin/bus-destinations", {
        method: "POST",
        body: values,
      });
    },
    onSuccess: () => {
      refresh();
      toast.add({ type: "success", title: "Destino creado" });
    },
    onError: onError,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Partial<BusDestinationPayload>;
    }) => {
      return apiFetch(`/api/admin/bus-destinations/${id}`, {
        method: "PATCH",
        body: values,
      });
    },
    onSuccess: () => {
      refresh();
      toast.add({ type: "success", title: "Destino actualizado" });
    },
    onError: onError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => {
      return apiFetch(`/api/admin/bus-destinations/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      refresh();
      toast.add({ type: "success", title: "Destino eliminado" });
    },
    onError: onError,
  });

  return { create, update, remove };
};
