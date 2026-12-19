"use client";

import { useCallback, useEffect, useState } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useAdminProduct } from "@/hooks/use-admin-product";
import { zodResolver } from "@hookform/resolvers/zod";
import { routes } from "@/config/routes";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api";
import Image from "next/image";
import { cn, formatPrice } from "@/lib/utils";
import Link from "next/link";
import {
  ImageKitAuthenticatorType,
  productCreateSchema,
  ProductType,
} from "@/config/type-schemas";
import z from "zod";
import RichTextEditor from "@/modules/components/admin/rich-text-editor";

/* IMAGEKIT */
import {
  ImageKitAbortError,
  ImageKitInvalidRequestError,
  ImageKitServerError,
  ImageKitUploadNetworkError,
  upload,
} from "@imagekit/next";

/* SHADCN UI */
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { HardDriveUpload, Star, UploadCloudIcon, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { ONLINE_DISCOUNT_PERCENT } from "@/config/store";
import { onlinePriceCents } from "@/lib/pricing";

const MAX_IMAGES = 6;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; //5MB

/* FORM-ONLY SCHEMA, separate from the wire-level productCreateSchema. Two reasons: 1. price is entered in dollars for a sane admin UX, but the API wants priceCents, so this schema validates the dollar value and the conversion happens at submit time; 2. `images` is managed as its own React state (sync upload status per file), not as a react-hook-form field, so it's deliverately excluded here and merged in only when building the request body. */
const productFormSchema = productCreateSchema
  .omit({
    priceCents: true,
    images: true,
    onlineDiscountPercent: true,
  })
  .extend({
    priceDollars: z.coerce
      .number({ message: "Ingrese un precio" })
      .positive({ message: "El precio debe ser mayor a 0" }),
    discountPercent: z.string().refine((value) => {
      return (
        value === "" || (/^\d{1,2}$/.test(value) && Number(value) <= 80),
        { message: "Ingrese un entero de 0 a 80, o déjelo vacío" }
      );
    }),
  });
type ProductFormValues = z.input<typeof productFormSchema>;

/* Client-side working shape for one image - a superset of what the API accepts, with extra fields (clientId, status) that exist only to drive the upload UI and are stripped out before the request body is built. */
type FormImage = {
  clientId: string;
  id?: string; // present only for an already-saved product_images row
  url: string;
  imageKitFileId: string;
  alt?: string;
  status: "uploading" | "done" | "error";
  errorMessage?: string;
};

const slugify = (value: string) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const makeClientId = () => {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const CreateUpdateProductForm = ({ product }: { product?: ProductType }) => {
  const { categories, createMutation, updateMutation, deleteUploadMutation } =
    useAdminProduct();

  const categoryOptions =
    product && !categories.some((cat) => cat.id === product.category.id)
      ? [...categories, product.category]
      : categories;

  const router = useRouter();
  const isEdit = Boolean(product?.id);

  const [images, setImages] = useState<FormImage[]>(() => {
    return (
      product?.images.map((img) => {
        return {
          clientId: img.id,
          id: img.id,
          url: img.url,
          /* Existing rows can theoretically have a null imageKitFileId (the column is nullable). The update contract requires a non-empty string on every image, so a legacy row missing it can't be resubmitted as-is - surfacing that here as a visible error is better than silently dropping the image or sending invalid date. */
          imageKitFileId: img.imageKitFileId ?? "",
          alt: img.alt ?? undefined,
          status: img.imageKitFileId ? "done" : "error",
          errorMessage: img.imageKitFileId
            ? undefined
            : "Falta la referencia de la imagen, quítela y vuelva a subirla",
        };
      }) ?? []
    );
  });

  /* Tracks changes to `images` specifically - isDirty (below) only covers registers react-hook-form fields, so an images-only edit (add, remove, reorder) would never flip isDirty and canSubmit would stay false even though something real changed. */
  const [imagesDirty, setImagesDirty] = useState(false);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    mode: "onTouched",
    defaultValues: product
      ? {
          name: product.name,
          slug: product.slug,
          categoryId: product.category.id,
          brand: product.brand ?? "",
          description: product.description,
          longDescription: product.longDescription,
          stock: product.stock,
          isFeatured: product.isFeatured,
          priceDollars: product.priceCents / 100,
          currency: product.currency,
          active: product.active,
          discountPercent:
            product.onlineDiscountPercent === null
              ? ""
              : String(product.onlineDiscountPercent),
        }
      : {
          name: "",
          slug: "",
          categoryId: "",
          brand: "",
          description: "",
          longDescription: "",
          stock: 0,
          isFeatured: false,
          priceDollars: undefined,
          currency: "bob",
          active: true,
          discountPercent: "",
        },
  });

  const {
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { isValid, isDirty },
  } = form;

  const [priceWatch, discountWatch] = useWatch({
    control,
    name: ["priceDollars", "discountPercent"],
  });
  const previewList = Math.round(Number(priceWatch ?? 0) * 100);
  const previewCents = onlinePriceCents(
    previewList,
    !discountWatch ? null : Number(discountWatch),
  );

  useEffect(() => {
    if (!product) return;
    reset({
      name: product.name,
      slug: product.slug,
      categoryId: product.category.id,
      brand: product.brand ?? "",
      description: product.description,
      longDescription: product.longDescription,
      stock: product.stock,
      isFeatured: product.isFeatured,
      priceDollars: product.priceCents / 100,
      currency: product.currency,
      active: product.active,
      discountPercent:
        product.onlineDiscountPercent === null
          ? ""
          : String(product.onlineDiscountPercent),
    });
    setImages(
      product.images.map((img) => {
        return {
          clientId: img.id,
          id: img.id,
          url: img.url,
          imageKitFileId: img.imageKitFileId ?? "",
          alt: img.alt ?? undefined,
          status: img.imageKitFileId ? "done" : "error",
          errorMessage: img.imageKitFileId
            ? undefined
            : "Falta la referencia de la imagen, quítela y vuelva a subirla",
        };
      }),
    );
    setImagesDirty(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  /* authenticator */
  const authenticator = async () => {
    try {
      const data = await apiFetch<ImageKitAuthenticatorType>(
        "/api/admin/imagekit/auth",
        {
          method: "GET",
        },
      );
      const { signature, expire, token, publicKey } = data;
      return {
        signature: signature,
        expire: expire,
        token: token,
        publicKey: publicKey,
      };
    } catch (err) {
      console.error("Error de autenticación: ", err);
      throw new Error("Fallo en la solicitud de autenticación");
    }
  };

  const uploadOne = async (file: File) => {
    const clientId = makeClientId();
    setImages((prev) => [
      ...prev,
      { clientId, url: "", imageKitFileId: "", status: "uploading" },
    ]);
    try {
      const { signature, expire, token, publicKey } = await authenticator();
      const result = await upload({
        file: file,
        fileName: file.name,
        signature: signature,
        expire: expire,
        token: token,
        publicKey: publicKey,
      });
      setImages((prev) => {
        return prev.map((img) => {
          return img.clientId === clientId
            ? {
                ...img,
                url: result?.url ?? "",
                imageKitFileId: result?.fileId ?? "",
                status: "done",
              }
            : img;
        });
      });
      setImagesDirty(true);
    } catch (err) {
      const message =
        err instanceof ImageKitAbortError
          ? "Carga cancelada"
          : err instanceof ImageKitInvalidRequestError
            ? err.message
            : err instanceof ImageKitUploadNetworkError
              ? "Error de red durante la carga"
              : err instanceof ImageKitServerError
                ? "Error del servicio de imágenes"
                : "Falló la carga";
      console.error("Falló la carga", err);
      setImages((prev) => {
        return prev.map((img) => {
          return img.clientId === clientId
            ? { ...img, status: "error", errorMessage: message }
            : img;
        });
      });
      toast.add({ type: "error", title: message });
    }
  };

  const onDrop = useCallback(
    (acceptedFiles: File[], rejections: FileRejection[]) => {
      rejections.forEach((rejection) => {
        toast.add({
          type: "error",
          title: `${rejection.file.name}: ${rejection.errors[0]?.message}`,
        });
      });

      const availableSlots = MAX_IMAGES - images.length;
      if (availableSlots <= 0) {
        toast.add({
          type: "warning",
          title: `Puede tener hasta ${MAX_IMAGES} imágenes`,
        });
        return;
      }
      const filesToUpload = acceptedFiles.slice(0, availableSlots);
      if (acceptedFiles.length > availableSlots) {
        toast.add({
          type: "warning",
          title: `Solo se pueden agregar ${availableSlots} imagen(es) más`,
        });
      }
      filesToUpload.forEach((file) => {
        return void uploadOne(file);
      });
    },
    [images.length],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDrop,
    accept: { "image/*": [] },
    maxSize: MAX_FILE_SIZE_BYTES,
    multiple: true,
    disabled: images.length >= MAX_IMAGES,
  });

  const removeImage = (clientId: string) => {
    const target = images.find((img) => {
      return img.clientId === clientId;
    });
    setImages((prev) => {
      return prev.filter((img) => {
        return img.clientId !== clientId;
      });
    });
    /* Only clean up ImageKit for uploads that were never saved to a product (no `id`) - an already-saved image is removed from the DB by simply leaving it out of the images array on submit, and the backend handles its own ImageKit cleanup after that commit. */
    if (!target?.id && target?.imageKitFileId) {
      deleteUploadMutation.mutate({ imageKitFileId: target.imageKitFileId });
    }
    setImagesDirty(true);
  };

  const makePrimary = (clientId: string) => {
    setImages((prev) => {
      const target = prev.find((img) => {
        return img.clientId === clientId;
      });
      if (!target) return prev;
      return [
        target,
        ...prev.filter((img) => {
          return img.clientId !== clientId;
        }),
      ];
    });
    setImagesDirty(true);
  };

  const hasPendingUploads = images.some((img) => {
    return img.status === "uploading";
  });
  const hasImageErrors = images.some((img) => {
    return img.status === "error";
  });
  const readyImages = images.filter((img) => {
    return img.status === "done";
  });

  const onSubmitForm = async (data: ProductFormValues) => {
    if (readyImages.length === 0) {
      toast.add({ type: "error", title: "Se require al menos una imagen" });
      return;
    }
    if (hasPendingUploads) {
      toast.add({ type: "error", title: "Espere a que terminen las cargas" });
      return;
    }
    const { priceDollars, discountPercent, ...rest } = data;

    const body = {
      ...rest,
      priceCents: Math.round((priceDollars as number) * 100),
      onlineDiscountPercent:
        discountPercent === "" ? null : Number(discountPercent),
      images: readyImages.map(({ id, url, imageKitFileId, alt }) => {
        return {
          ...(id ? { id } : {}),
          url: url,
          imageKitFileId: imageKitFileId,
          ...(alt ? { alt } : {}),
        };
      }),
    };

    try {
      if (isEdit && product) {
        await updateMutation.mutateAsync({
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          body: body as any,
          id: product.id,
        });
        toast.add({ type: "success", title: "Producto actualizado" });
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await createMutation.mutateAsync({ body: body as any });
        toast.add({ type: "success", title: "Producto creado" });
      }
      router.push(routes.admin);
    } catch (err) {
      /* Surface the backend's actual message (slug conflict, invalid category, etc.) instead of a generic string - errorHandlerMiddleware always returns {error: "..."}, and apiFetch throws that as err.message */
      const message =
        err instanceof Error ? err.message : "No se pudo guardar el producto";
      toast.add({ type: "error", title: message });
    }
  };

  const isMutating = createMutation.isPending || updateMutation.isPending;
  const canSubmit =
    isValid &&
    (isDirty || imagesDirty) &&
    !hasPendingUploads &&
    readyImages.length > 0;

  return (
    <Card className="rounded-md sm:max-w-lg">
      <div>
        <form id="create-update-product" onSubmit={handleSubmit(onSubmitForm)}>
          <CardContent className="px-6">
            {/* NAME, SLUG, CATEGORY, DESCRIPTION */}
            <FieldGroup className="gap-1 space-y-2">
              {/* NAME */}
              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => {
                  return (
                    <Field data-invalid={fieldState.invalid} className="gap-1">
                      <FieldLabel
                        htmlFor="name-product-admin"
                        className="text-foreground"
                      >
                        Nombre del producto
                        <span className="text-destructive">*</span>
                      </FieldLabel>
                      <Input
                        {...field}
                        id="name-product-admin"
                        aria-invalid={fieldState.invalid}
                        placeholder="Nombre del producto"
                        autoComplete="off"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  );
                }}
              />

              {/* SLUG */}
              <Controller
                name="slug"
                control={control}
                render={({ field, fieldState }) => {
                  return (
                    <Field data-invalid={fieldState.invalid} className="gap-1">
                      <FieldLabel
                        htmlFor="slug-product-admin"
                        className="text-foreground"
                      >
                        Slug
                        <span className="text-destructive">*</span>
                      </FieldLabel>

                      <Input
                        {...field}
                        id="slug-product-admin"
                        aria-invalid={fieldState.invalid}
                        placeholder="slug-del-producto"
                        autoComplete="off"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className="text-foreground mx-auto mt-1 max-w-44 border text-xs underline"
                        onClick={() => {
                          setValue("slug", slugify(watch("name") || ""), {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }}
                      >
                        Generar a partir del nombre
                      </Button>
                    </Field>
                  );
                }}
              />

              {/* CATEGORY */}
              <Controller
                name="categoryId"
                control={control}
                render={({ field, fieldState }) => {
                  const selectedCategory = categoryOptions.find((cat) => {
                    return cat.id === field.value;
                  });
                  return (
                    <Field
                      // orientation="vertical"
                      data-invalid={fieldState.invalid}
                      className="gap-1"
                    >
                      <FieldContent>
                        <FieldLabel
                          htmlFor="select-category"
                          className="text-foreground"
                        >
                          Categoría
                          <span className="text-destructive">*</span>
                        </FieldLabel>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </FieldContent>
                      <Select
                        name={field.name}
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger
                          id="select-category"
                          aria-invalid={fieldState.invalid}
                          className="min-w-30"
                        >
                          <SelectValue placeholder="Seleccione una categoría">
                            {selectedCategory?.name}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {categoryOptions.map((cat) => {
                            return (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </Field>
                  );
                }}
              />

              {/* BRAND */}
              <Controller
                name="brand"
                control={control}
                render={({ field, fieldState }) => {
                  return (
                    <Field data-invalid={fieldState.invalid} className="gap-1">
                      <FieldLabel
                        htmlFor="brand-product-admin"
                        className="text-foreground"
                      >
                        Marca
                        <span className="text-destructive">*</span>
                      </FieldLabel>
                      <Input
                        {...field}
                        id="brand-product-admin"
                        aria-invalid={fieldState.invalid}
                        placeholder="Marca del producto"
                        autoComplete="off"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  );
                }}
              />

              {/* DESCRIPTION */}
              <Controller
                name="description"
                control={control}
                render={({ field, fieldState }) => {
                  return (
                    <Field data-invalid={fieldState.invalid} className="gap-1">
                      <FieldLabel
                        htmlFor="description-product-admin"
                        className="text-foreground"
                      >
                        Descripción corta
                        <span className="text-destructive">*</span>
                      </FieldLabel>
                      <Textarea
                        {...field}
                        id="description-product-admin"
                        placeholder="Se muestra en listados y resultados de búsqueda"
                        autoComplete="off"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  );
                }}
              />

              {/* LONG DESCRIPTION */}
              <Controller
                name="longDescription"
                control={control}
                render={({ field, fieldState }) => {
                  return (
                    <Field data-invalid={fieldState.invalid} className="gap-1">
                      <FieldLabel
                        htmlFor="long-description-product-admin"
                        className="text-foreground"
                      >
                        Descripción completa
                        <span className="text-destructive">*</span>
                      </FieldLabel>
                      <FieldDescription>
                        Obligatoria. Admite negrilla, cursiva, y listas (mínimo
                        10 caracteres).
                      </FieldDescription>
                      <RichTextEditor
                        id="long-description-product-admin"
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  );
                }}
              />

              {/* PRICE & CURRENCY */}
              <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field className="">
                  <Controller
                    name="priceDollars"
                    control={control}
                    render={({ field, fieldState }) => {
                      return (
                        <Field
                          data-invalid={fieldState.invalid}
                          className="gap-1"
                        >
                          <FieldLabel
                            htmlFor="price-product-admin"
                            className="text-foreground"
                          >
                            Precio de lista (BOB)
                            <span className="text-destructive">*</span>
                          </FieldLabel>
                          <Input
                            // {...field}
                            type="number"
                            id="price-product-admin"
                            name={field.name}
                            onBlur={field.onBlur}
                            ref={field.ref}
                            aria-invalid={fieldState.invalid}
                            autoComplete="off"
                            placeholder="19.99"
                            step="0.01"
                            min="0.01"
                            value={
                              field.value == null ? "" : String(field.value)
                            }
                            onChange={(event) => {
                              const raw = event.target.value;
                              field.onChange(
                                raw === "" ? undefined : Number(raw),
                              );
                            }}
                          />
                          <FieldDescription>
                            Los clientes que pagan en línea reciben{" "}
                            {ONLINE_DISCOUNT_PERCENT}% de descuento
                            automáticamente.
                          </FieldDescription>
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      );
                    }}
                  />
                </Field>
                {/* <Field className="flex-1">
                  <Controller
                    name="currency"
                    control={control}
                    render={({ field, fieldState }) => {
                      return (
                        <Field
                          data-invalid={fieldState.invalid}
                          className="gap-1"
                        >
                          <FieldLabel htmlFor="currency-product-admin">
                            Moneda
                          </FieldLabel>
                          <Input
                            {...field}
                            type="text"
                            id="currency-product-admin"
                            disabled={true}
                            aria-invalid={fieldState.invalid}
                            autoComplete="off"
                          />
                        </Field>
                      );
                    }}
                  />
                </Field> */}
                <Field className="">
                  <Controller
                    name="stock"
                    control={control}
                    render={({ field, fieldState }) => {
                      return (
                        <Field
                          data-invalid={fieldState.invalid}
                          className="gap-1"
                        >
                          <FieldLabel
                            htmlFor="stock-product-admin"
                            className="text-foreground"
                          >
                            Existencias
                          </FieldLabel>
                          <Input
                            type="number"
                            id="stock-product-admin"
                            name={field.name}
                            onBlur={field.onBlur}
                            ref={field.ref}
                            aria-invalid={fieldState.invalid}
                            autoComplete="off"
                            min="0"
                            value={
                              field.value == null ? "" : String(field.value)
                            }
                            onChange={(event) => {
                              const raw = event.target.value;
                              field.onChange(
                                raw === "" ? undefined : Number(raw),
                              );
                            }}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      );
                    }}
                  />
                </Field>
              </FieldGroup>
              <Field className="mb-4">
                <Controller
                  name="discountPercent"
                  control={control}
                  render={({ field, fieldState }) => {
                    return (
                      <Field
                        data-invalid={fieldState.invalid}
                        className="gap-1"
                      >
                        <FieldLabel
                          htmlFor="discount-product-admin"
                          className="text-foreground"
                        >
                          Descuento en línea (%)
                        </FieldLabel>
                        <Input
                          {...field}
                          id="discount-product-admin"
                          type="number"
                          min="0"
                          max="80"
                          step="1"
                          inputMode="numeric"
                          aria-invalid={fieldState.invalid}
                          placeholder={`${ONLINE_DISCOUNT_PERCENT}% (el de la tienda)`}
                        />
                        <FieldDescription>
                          Vacío usa el descuento de la tienda (
                          {ONLINE_DISCOUNT_PERCENT}%). Escriba 0 para que este
                          producto no tenga descuento.{" "}
                          {previewList > 0 &&
                            ` Precio en línea: ${formatPrice(previewCents, "bob")}.`}
                        </FieldDescription>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    );
                  }}
                />
              </Field>
            </FieldGroup>

            {/* IMAGES */}
            <FieldGroup className="gap-2">
              <FieldLabel>
                Imagenes ({images.length}/{MAX_IMAGES}) - la primera es la
                imagen principal
              </FieldLabel>
              <div
                {...getRootProps()}
                className={cn(
                  "flex min-h-24 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-6 text-center transition-colors",
                  isDragActive && "border-primary bg-primary/5",
                  images.length >= MAX_IMAGES &&
                    "cursor-not-allowed opacity-50",
                )}
              >
                <input {...getInputProps()} />
                <UploadCloudIcon className="text-muted-foreground size-6" />
                <p className="text-muted-foreground text-sm">
                  {isDragActive
                    ? "Suelte las imágenes aquí"
                    : "Arrastre las imágenes aquí, o haga clic para buscarlas"}
                </p>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {images.map((img, index) => {
                    return (
                      <div
                        key={img.clientId}
                        className="relative aspect-square overflow-hidden rounded-md border"
                      >
                        {img.status === "uploading" ? (
                          <div className="bg-muted flex h-full w-full items-center justify-center">
                            <Spinner />
                          </div>
                        ) : img.status === "error" ? (
                          <div className="bg-destructive/10 flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center">
                            <span className="text-destructive text-xs">
                              {img.errorMessage ?? "Falló la carga"}
                            </span>
                          </div>
                        ) : (
                          <Image
                            src={img.url}
                            alt={img.alt ?? ""}
                            fill
                            className="object-cover"
                          />
                        )}

                        {index === 0 && img.status === "done" && (
                          <span className="bg-primary text-primary-foreground absolute top-1 left-1 rounded px-1.5 py-0.5 text-[10px]">
                            Principal
                          </span>
                        )}
                        <Button
                          size="xs"
                          variant="ghost"
                          className="bg-muted absolute right-1 px-1"
                          type="button"
                          onClick={() => {
                            removeImage(img.clientId);
                          }}
                        >
                          <X className="size-3.5" />
                        </Button>
                        {index !== 0 && img.status === "done" && (
                          <Button
                            size="xs"
                            variant="ghost"
                            type="button"
                            onClick={() => makePrimary(img.clientId)}
                            className="bg-background/80 absolute bottom-1 left-1 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px]"
                          >
                            <Star className="size-3" />
                            <span>Hacer principal</span>
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {hasImageErrors && (
                <p className="text-destructive text-xs">
                  Quite o reintente las cargas fallidas antes de guardar
                </p>
              )}

              {/* ACTIVE /FEATURED */}
              <FieldGroup className="mt-2 gap-2">
                <Controller
                  name="active"
                  control={control}
                  render={({ field, fieldState }) => {
                    return (
                      <Field
                        data-invalid={fieldState.invalid}
                        className="gap-1"
                      >
                        <FieldContent>
                          <FieldLabel htmlFor="active-product-admin">
                            <Field
                              orientation="horizontal"
                              className="flex items-center justify-between"
                            >
                              <div className="flex flex-col">
                                <FieldTitle>Producto activo</FieldTitle>
                                <FieldDescription>
                                  Los productos activos se muestran en la tienda
                                </FieldDescription>
                              </div>
                              <Switch
                                id="active-product-admin"
                                className="cursor-pointer"
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </Field>
                          </FieldLabel>
                        </FieldContent>
                      </Field>
                    );
                  }}
                />
                <Controller
                  name="isFeatured"
                  control={control}
                  render={({ field, fieldState }) => {
                    return (
                      <Field
                        data-invalid={fieldState.invalid}
                        className="gap-1"
                      >
                        <FieldContent>
                          <FieldLabel htmlFor="featured-product-admin">
                            <Field
                              orientation="horizontal"
                              className="flex items-center justify-between"
                            >
                              <div className="flex flex-col">
                                <FieldTitle>Destacado</FieldTitle>
                                <FieldDescription>
                                  Se muestra en los destacados de la página de
                                  inicio
                                </FieldDescription>
                              </div>
                              <Switch
                                id="featured-product-admin"
                                className="cursor-pointer"
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </Field>
                          </FieldLabel>
                        </FieldContent>
                      </Field>
                    );
                  }}
                />
              </FieldGroup>
            </FieldGroup>
          </CardContent>

          {!canSubmit && !isMutating && (
            <p className="text-muted-foreground mt-4 px-6 text-xs">
              Los campos marcados con * son obligatorios y al menos una imagen
              debe terminar de subirse.
            </p>
          )}

          {/* ACTION BUTTONS */}
          <CardFooter className="mt-6 flex w-full items-center justify-between gap-4 rounded-b-md px-6 py-4">
            <Link
              href={routes.admin}
              className={cn(
                buttonVariants({ variant: "secondary", size: "default" }),
                "flex-1",
              )}
            >
              Cancelar
            </Link>
            <Button
              size="default"
              type="submit"
              form="create-update-product"
              className="flex flex-1 items-center justify-center gap-2"
              disabled={!canSubmit || isMutating}
            >
              {isMutating ? (
                <Spinner />
              ) : (
                <HardDriveUpload className="size-4" />
              )}
              <span>
                {isMutating
                  ? isEdit
                    ? "Actualizando..."
                    : "Creando..."
                  : isEdit
                    ? "Guardar cambios"
                    : "Crear producto"}
              </span>
            </Button>
          </CardFooter>
        </form>
      </div>
    </Card>
  );
};

export default CreateUpdateProductForm;
