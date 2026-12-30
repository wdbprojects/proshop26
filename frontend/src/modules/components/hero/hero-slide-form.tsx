"use client";

import FormTextField from "@/components/shared/form-text-field";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CategoriesResponse, IHeroSlideAdmin } from "@/config/type-schemas";
import { useHeroSlideActions } from "@/hooks/use-hero-slides";
import { apiFetch } from "@/lib/api";
import {
  heroSlideFormSchema,
  HeroSlideFormValues,
  toSlideFormValues,
  toSlidePayload,
} from "@/schemas/hero-slide-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import HeroImageField from "@/modules/components/hero/hero-image-field";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import ProductPicker from "./product-picker";

const TARGETS = [
  { value: "product", label: "Un producto" },
  { value: "category", label: "Una categoría" },
] as const;

const HeroSlideForm = ({
  slide,
  onDone,
}: {
  slide?: IHeroSlideAdmin;
  onDone: () => void;
}) => {
  const { save } = useHeroSlideActions();
  const { data } = useQuery<CategoriesResponse>({
    queryKey: ["product-categories"],
    queryFn: () => {
      return apiFetch("/api/products/categories", { method: "GET" });
    },
  });

  const categories = data?.categories ?? [];

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<HeroSlideFormValues>({
    resolver: zodResolver(heroSlideFormSchema),
    defaultValues: toSlideFormValues(slide),
  });

  const [targetType, productName, imageUrl] = useWatch({
    control,
    name: ["targetType", "productName", "imageUrl"],
  });

  const onSubmit = (values: HeroSlideFormValues) => {
    save.mutate(
      { id: slide?.id, values: toSlidePayload(values) },
      { onSuccess: onDone },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <Field className="gap-2">
          <FieldLabel>El botón lleva a</FieldLabel>
          <div className="grid grid-cols-2 gap-2">
            {TARGETS.map((target) => {
              return (
                <Button
                  key={target.value}
                  type="button"
                  variant={targetType === target.value ? "default" : "outline"}
                  onClick={() => {
                    setValue("targetType", target.value);
                  }}
                >
                  {target.label}
                </Button>
              );
            })}
          </div>
        </Field>

        {targetType === "product" ? (
          <Field className="gap-2">
            <FieldLabel>Product</FieldLabel>
            <ProductPicker
              selectedName={productName}
              onSelect={(id, name) => {
                setValue("productId", id, { shouldValidate: true });
                setValue("productName", name);
              }}
            />
            <FieldError
              errors={[errors.productId]}
              className="text-xs italic"
            />
          </Field>
        ) : (
          <Controller
            control={control}
            name="categoryId"
            render={({ field, fieldState }) => {
              const selected = categories.find((category) => {
                return category.id === field.value;
              });
              return (
                <Field className="gap-2">
                  <FieldLabel>Categoría</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      return field.onChange(value ?? "");
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Seleccione una categoría">
                        {selected?.name}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => {
                        return (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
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
        )}

        <FormTextField
          control={control}
          name="eyebrow"
          label="Texto pequeño (opcional)"
          placeholder="Oferta de la semana"
        />
        <FormTextField control={control} name="title" label="Título" />
        <FormTextField
          control={control}
          name="subtitle"
          label="Descripción corta (opcional)"
        />
        <FormTextField
          control={control}
          name="ctaLabel"
          label="Texto del botón"
        />

        <Field className="gap-2">
          <FieldLabel>Imagen</FieldLabel>
          <HeroImageField
            url={imageUrl}
            onChange={(url, fileId) => {
              setValue("imageUrl", url, { shouldValidate: true });
              setValue("imageKitFileId", fileId);
            }}
          />
          <FieldDescription>
            Opcional para productos (se usa su foto principal), obligatoria para
            categorías.
          </FieldDescription>
          <FieldError errors={[errors.imageUrl]} className="text-xs italic" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormTextField
            control={control}
            name="startsAt"
            label="Desde (opcional)"
            type="datetime-local"
          />
          <FormTextField
            control={control}
            name="endsAt"
            label="Hasta (opcional)"
            type="datetime-local"
          />
        </div>

        <FormTextField
          control={control}
          name="sortOrder"
          label="Orden (menor aparece primero)"
          type="number"
        />

        <Controller
          control={control}
          name="active"
          render={({ field }) => {
            return (
              <Field
                orientation="horizontal"
                className="flex items-center justify-between"
              >
                <FieldTitle>Activo</FieldTitle>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </Field>
            );
          }}
        />
      </FieldGroup>

      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <Spinner />} <span>Guardar</span>
        </Button>
      </div>
    </form>
  );
};

export default HeroSlideForm;
