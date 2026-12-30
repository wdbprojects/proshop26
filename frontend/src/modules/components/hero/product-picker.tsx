"use client";

import { Input } from "@/components/ui/input";
import { useProductSuggestions } from "@/hooks/use-product-suggestions";
import { useState } from "react";

const ProductPicker = ({
  selectedName,
  onSelect,
}: {
  selectedName: string;
  onSelect: (id: string, name: string) => void;
}) => {
  const [query, setQuery] = useState("");
  const { suggestions } = useProductSuggestions(query);

  return (
    <div className="space-y-2">
      {selectedName && (
        <p className="bg-muted rounded-xl px-3 py-2 text-sm">{selectedName}</p>
      )}
      <Input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
        placeholder="Buscar producto por nombre..."
        aria-label="Buscar producto"
        autoComplete="off"
      />
      {query.trim().length >= 2 && suggestions.length > 0 && (
        <ul className="max-h-48 divide-y overflow-y-auto rounded-xl border">
          {suggestions.map((item) => {
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="hover:bg-muted w-full px-3 py-2 text-left text-sm"
                  onClick={() => {
                    onSelect(item.id, item.name);
                    setQuery("");
                  }}
                >
                  {item.name}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default ProductPicker;
