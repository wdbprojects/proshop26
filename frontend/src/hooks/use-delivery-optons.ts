import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { DeliveryOptions } from "@/config/type-schemas";

export const useDeliveryOptions = () => {
  return useQuery<DeliveryOptions>({
    queryKey: ["delivery", "options"],
    queryFn: () => {
      return apiFetch<DeliveryOptions>("/api/delivery/options", {
        method: "GET",
      });
    },
    staleTime: 5 * 60 * 1000,
  });
};
