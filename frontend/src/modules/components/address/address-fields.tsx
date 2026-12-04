"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { DEPARTMENTS } from "@/config/departments";
import { useCurrentLocation } from "@/hooks/use-current-location";
import { AddressFormValues } from "@/schemas/address-schemas";
import LocationMap from "@/modules/components/address/location-map";

import { CheckCircle2Icon, LocateFixedIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Control, Controller, UseFormReturn } from "react-hook-form";
import { MapFocus } from "@/modules/components/address/location-map-client";
import { PlaceResult } from "@/lib/geocode";
import PlaceSearch from "@/modules/components/address/place-search";

type TextName = "label" | "fullName" | "phone" | "zone" | "street";

// phones outdoors report 5 to 50m. Anything above this is a network or IP guess.
const MAX_PIN_ACCURACY_M = 500;

const formatMeters = (meters: number) => {
  return meters >= 1000 ? `${Math.round(meters / 1000)}` : `${meters} m`;
};

export const TextField = ({
  control,
  name,
  label,
  placeholder,
  type = "text",
  autoComplete = "off",
}: {
  control: Control<AddressFormValues>;
  name: TextName;
  label: string;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
}) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        return (
          <Field className="gap-2" data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`addr-${name}`}>{label}</FieldLabel>
            <Input
              id={`addr-${name}`}
              type={type}
              placeholder={placeholder}
              autoComplete={autoComplete}
              aria-invalid={fieldState.invalid}
              {...field}
            />
            <FieldError
              errors={[fieldState.error]}
              className="text-xs italic"
            />
          </Field>
        );
      }}
    />
  );
};

const round6 = (value: number) => {
  return Math.round(value * 1_000_000) / 1_000_000;
};

const AddressFields = ({
  form,
}: {
  form: UseFormReturn<AddressFormValues>;
}) => {
  const { control, setValue, trigger, watch } = form;
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [approx, setApprox] = useState<number | null>(null);
  const location = useCurrentLocation();

  // const hasLocation = watch("latitude") !== null && watch("longitude") !== null;
  const latitude = watch("latitude");
  const longitude = watch("longitude");
  const hasLocation = latitude !== null && longitude !== null;

  const handlePinChange = (lat: number, lng: number) => {
    setValue("latitude", lat, { shouldDirty: true });
    setValue("longitude", lng, { shouldDirty: true });
    setAccuracy(null);
    setApprox(null);
    setFocus(null);
    void trigger("reference");
  };

  const handleLocate = () => {
    location.request((coords) => {
      if (coords.accuracy > MAX_PIN_ACCURACY_M) {
        // too imprecise to trust as a pin: show the area and let the customer place it
        setApprox(Math.round(coords.accuracy));
        setFocus({
          lat: coords.latitude,
          lng: coords.longitude,
          radius: coords.accuracy,
        });
        return;
      }
      setApprox(null);
      setFocus(null);
      setValue("latitude", round6(coords.latitude), { shouldDirty: true });
      setValue("longitude", round6(coords.longitude), { shouldDirty: true });
      setAccuracy(Math.round(coords.accuracy));
      // the "share location or describe" error lives on `reference`, so re-check it
      void trigger("reference");
    });
  };

  const handleSelectPlace = (place: PlaceResult) => {
    setApprox(null);
    setFocus({
      lat: place.lat,
      lng: place.lng,
      bounds: place.bounds ?? undefined,
    });
  };

  const clearLocation = () => {
    setValue("latitude", null, { shouldDirty: true });
    setValue("longitude", null, { shouldDirty: true });
    setAccuracy(null);
    setApprox(null);
    setFocus(null);
  };

  return (
    <>
      <TextField
        control={control}
        name="fullName"
        label="Nombre Completo"
        placeholder="Juán Pérez"
        autoComplete="name"
      />
      <TextField
        control={control}
        name="phone"
        label='Teléfono (el "delivery" puede llamarlo/a)'
        placeholder="+591 7xxxxxxx"
        type="tel"
        autoComplete="tel"
      />
      <Controller
        control={control}
        name="city"
        render={({ field, fieldState }) => {
          return (
            <Field className="gap-2" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="addr-city">Departmento</FieldLabel>
              <Select
                name={field.name}
                value={field.value}
                onValueChange={(value) => {
                  return field.onChange(value ?? "");
                }}
              >
                <SelectTrigger
                  name="addr-city"
                  className="w-full"
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue placeholder="Seleccione un departamento" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((department) => {
                    return (
                      <SelectItem key={department} value={department}>
                        {department}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <FieldError
                errors={[fieldState.error]}
                className="text-xs italic"
              />
            </Field>
          );
        }}
      />
      {watch("city") && watch("city") !== "La Paz" && (
        <p>
          Por ahora, la entrega a domicilio solo está disponible en La Paz y El
          Alto. Si su pedido es para otra ciudad, escríbanos antes de pagar para
          coordinar el envío. Enviamos por flota a otras ciudades.
        </p>
      )}
      <TextField
        control={control}
        name="zone"
        label="Ciudad, localidad o zona (opcional)"
        placeholder="Sopocachi"
      />
      <TextField
        control={control}
        name="street"
        label="Calle y número (opcional)"
      />

      {/* LOCATION */}
      <Field className="gap-2">
        <FieldLabel>Ubicación de entrega</FieldLabel>
        {hasLocation ? (
          <div className="bg-muted flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2 text-sm">
            <span className="flex items-center gap-2">
              <CheckCircle2Icon className="size-4 text-green-600" />
              <span>
                Ubicación guardada{" "}
                {accuracy !== null &&
                  ` (precisión aproximada de ${accuracy} m)`}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={handleLocate}
                disabled={location.loading}
              >
                Actualizar
              </Button>
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={clearLocation}
              >
                <XIcon className="size-3" />
                <span>Quitar</span>
              </Button>
            </span>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={handleLocate}
            disabled={location.loading}
          >
            {location.loading ? <Spinner /> : <LocateFixedIcon />}
            <span>
              {location.loading
                ? "Obteniendo su ubicación..."
                : "Usar mi ubicación actual"}
            </span>
          </Button>
        )}
        {location.error && (
          <p className="text-destructive text-xs">{location.error}</p>
        )}

        {approx !== null && (
          <p
            role="status"
            className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200"
          >
            Su dispositivo solo pudo estimar su ubicación en un radio de unos{" "}
            {formatMeters(approx)}. Los computadores suelen usar la red de
            Internet y no GPS, por eso puede mostrar otra zona o ciudad. Busque
            su calle o zona, o toque el mapa para colocar el marcador.
          </p>
        )}
        <PlaceSearch onSelect={handleSelectPlace} />
        <LocationMap
          latitude={latitude}
          longitude={longitude}
          onChange={handlePinChange}
          focus={focus}
        />
        <FieldDescription>
          Toque el mapa para colocar el marcador, o arrastrelo hasta su puerta
          de forma exacta. En un computador la ubicación puede ser imprecisa:
          use la búsqueda. Desde el celular el botón de arriba es más exacto.
        </FieldDescription>
      </Field>

      <Controller
        control={control}
        name="reference"
        render={({ field, fieldState }) => {
          return (
            <Field className="gap-2" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="addr-reference">
                Cómo encontrarlo/a
              </FieldLabel>
              <Textarea
                id="addr-reference"
                rows={3}
                placeholder="Puerta azul, junto a la farmacia, segundo piso"
                aria-invalid={fieldState.invalid}
                {...field}
              />
              <FieldError
                errors={[fieldState.error]}
                className="text-xs italic"
              />
            </Field>
          );
        }}
      />
    </>
  );
};

export default AddressFields;
