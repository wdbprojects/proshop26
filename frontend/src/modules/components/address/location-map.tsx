"use client";

import { Skeleton } from "@/components/ui/skeleton";
import dynamic from "next/dynamic";

const LocationMap = dynamic(
  () => import("@/modules/components/address/location-map-client"),
  {
    ssr: false,
    loading: () => (
      <Skeleton className="mt-3 aspect-square w-full max-w-120 rounded-2xl" />
    ),
  },
);

export default LocationMap;
