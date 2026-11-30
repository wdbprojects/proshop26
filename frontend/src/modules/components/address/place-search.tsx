"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { PlaceResult, searchPlaces } from "@/lib/geocode";
import { useMutation } from "@tanstack/react-query";
import { MapPinIcon, SearchIcon } from "lucide-react";
import { useState } from "react";

const PlaceSearch = ({
  onSelect,
}: {
  onSelect: (place: PlaceResult) => void;
}) => {
  const [query, setQuery] = useState("");
  const search = useMutation({
    mutationFn: (value: string) => searchPlaces(value),
  });

  const run = () => {
    const value = query.trim();
    if (value.length < 3 || search.isPending) return;
    search.mutate(value);
  };

  const results = search.data ?? [];

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              run();
            }
          }}
          placeholder="Buscar una calle, zona, o lugar conocido"
          aria-label="Buscar una dirección en el mapa"
          autoComplete="off"
          enterKeyHint="search"
        />
        <Button
          type="button"
          variant="outline"
          onClick={run}
          disabled={search.isPending || query.trim().length < 3}
        >
          {search.isPending ? <Spinner /> : <SearchIcon />}
          <span className="hidden sm:inline">Buscar</span>
        </Button>
      </div>

      {search.isError && (
        <p className="text-destructive text-xs">
          No se pudo buscar. Inténtelo de nuevo, o toque el mapa para colocar el
          marcador.
        </p>
      )}

      {search.isSuccess && results.length === 0 && (
        <p className="text-muted-foreground text-xs">
          Sin resultados. Pruebe con otro nombre, o toque el mapa para colocar
          el marcador.
        </p>
      )}

      {results.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {results.map((place) => {
            return (
              <li key={place.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(place);
                    search.reset();
                  }}
                  className="hover:bg-muted flex w-full items-start gap-2 px-3 py-2 text-left text-xs"
                >
                  <MapPinIcon className="text-primary mt-0.5 size-3.5 shrink-0" />
                  <span className="line-clamp-2">{place.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default PlaceSearch;
