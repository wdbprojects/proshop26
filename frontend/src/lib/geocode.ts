export type PlaceResult = {
  id: number;
  label: string;
  lat: number;
  lng: number;
  // [south, west, north, east]
  bounds: [number, number, number, number] | null;
};

type NominatimItem = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  // [south, north, west, east] as strings
  boundingbox?: [string, string, string, string];
};

export const searchPlaces = async (query: string): Promise<PlaceResult[]> => {
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    countrycodes: "bo",
    limit: "5",
    "accept-language": "es",
  });
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
  );
  if (!response.ok) throw new Error("Error en la búsqueda.");

  const items = (await response.json()) as NominatimItem[];

  return items.map((item) => {
    const box = item.boundingbox?.map(Number);
    return {
      id: item.place_id,
      label: item.display_name.replace(/, Bolivia$/, ""),
      lat: Number(item.lat),
      lng: Number(item.lon),
      bounds:
        box &&
        box.length === 4 &&
        box.every((n) => {
          return Number.isFinite(n);
        })
          ? ([box[0], box[2], box[1], box[3]] as [
              number,
              number,
              number,
              number,
            ])
          : null,
    };
  });
};
