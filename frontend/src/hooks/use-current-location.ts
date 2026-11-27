"use client";

import { useState } from "react";

export type Coords = { latitude: number; longitude: number; accuracy: number };

export const useCurrentLocation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = (onSuccess: (coords: Coords) => void) => {
    if (!("geolocation" in navigator)) {
      setError("Su navegador no admite geolocalización.");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLoading(false);
        onSuccess({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (err) => {
        setLoading(false);
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Se denegó el permiso de ubicación. Permítalo en la configuración de su navegador, o describa abajo cómo encontrarle."
            : "No se pudo obtener su ubicación. Inténtelo de nuevo, o describa abajo cómo encontrarle.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };
  return { request: request, loading: loading, error: error };
};
