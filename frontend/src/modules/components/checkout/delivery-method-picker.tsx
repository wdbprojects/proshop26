"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { DeliveryMethod, DeliveryOptions } from "@/config/type-schemas";
import { cn } from "cn";
import { BusIcon, StoreIcon, TruckIcon } from "lucide-react";

const DeliveryMethodPicker = ({
  options,
  available,
  selected,
  onSelect,
}: {
  options: DeliveryOptions;
  available: DeliveryMethod[];
  selected: DeliveryMethod;
  onSelect: (method: DeliveryMethod) => void;
}) => {
  const items = [
    {
      value: "local" as const,
      title: "Entrega a domicilio",
      description:
        "En La Paz y El Alto. Un mensajero lleva su pedido a la ubicación que marque en el mapa. El costo del envío se paga directamente al mensajero al recibirlo.",
      icon: TruckIcon,
    },
    {
      value: "bus" as const,
      title: "Envío por flota",
      description:
        "Para otras ciudades. Despachamos por flota y Ud. recoge el pedido de la terminal de destino. El flete se paga allá (por pagar)",
      icon: BusIcon,
    },
    {
      value: "pickup" as const,
      title: "Recoger en tienda",
      description: options.pickup
        ? `Sin costo. ${options.pickup.days}, ${options.pickup.hours}`
        : "Sin costo",
      icon: StoreIcon,
    },
  ].filter((item) => {
    return available.includes(item.value);
  });

  return (
    <RadioGroup
      value={selected}
      onValueChange={(value) => onSelect(String(value) as DeliveryMethod)}
    >
      {items.map((item) => {
        return (
          <div
            key={item.value}
            onClick={() => onSelect(item.value)}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition",
              selected === item.value
                ? "border-primary bg-primary/5"
                : "hover:border-primary/40",
            )}
          >
            <RadioGroupItem value={item.value} className="mt-1" />
            <item.icon className="text-primary mt-0.5 size-5 shrink-0" />
            <div className="space-y-0.5">
              <p className="font-medium">{item.title}</p>
              <p className="text-muted-foreground text-sm">
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </RadioGroup>
  );
};

export default DeliveryMethodPicker;
