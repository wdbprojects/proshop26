"use client";

import ErrorCard from "@/components/shared/error-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { IHeroSlideAdmin } from "@/config/type-schemas";
import {
  useHeroSlideActions,
  useManageHeroSlides,
} from "@/hooks/use-hero-slides";
import {
  toSlideFormValues,
  toSlidePayload,
} from "@/schemas/hero-slide-schemas";
import { ImageIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import HeroSlideForm from "@/modules/components/hero/hero-slide-form";
import ConfirmDialog from "@/components/shared/confirm-dialog";

const slideStatus = (slide: IHeroSlideAdmin) => {
  const now = new Date();
  if (!slide.active) return "Inactivo";
  if (slide.endsAt && new Date(slide.endsAt) <= now) return "Vencido";
  if (slide.startsAt && new Date(slide.startsAt) > now) return "Programado";
  if (slide.product && !slide.product.active) return "Producto inactivo";
  if (slide.product && slide.product.stock <= 0) return "Sin stock";
  if (slide.category && !slide.category.active) return "Categoría inactiva";
  return "En portada";
};

const HeroSlidesPage = () => {
  const { data, isLoading, isError } = useManageHeroSlides();
  const { save, remove } = useHeroSlideActions();
  const [dialog, setDialog] = useState<{
    open: boolean;
    slide?: IHeroSlideAdmin;
  }>({ open: false });
  const [deleting, setDeleting] = useState<IHeroSlideAdmin | null>(null);

  if (isError) return <ErrorCard />;
  const slides = data?.slides ?? [];

  const toggle = (slide: IHeroSlideAdmin) => {
    const values = toSlidePayload(toSlideFormValues(slide));
    save.mutate({ id: slide.id, values: { ...values, active: !slide.active } });
  };

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <ImageIcon className="text-primary size-7" />
            <span>Anuncios de portada</span>
          </h1>
          <p>Máximo {data?.maxActive ?? 6} activos a la vez</p>
        </div>
        <Button
          onClick={() => {
            return setDialog({ open: true });
          }}
        >
          <PlusIcon className="size-4" />
          <span>Nuevo anuncio</span>
        </Button>
      </div>

      {isLoading && <Skeleton className="h-24 w-full" />}
      {!isLoading && slides.length === 0 && (
        <p className="text-muted-foreground text-sm">Aún no hay anuncios</p>
      )}

      <ul className="space-y-3">
        {slides.map((slide) => {
          const image = slide.imageUrl ?? slide.product?.images[0]?.url;
          const status = slideStatus(slide);
          return (
            <li key={slide.id}>
              <Card>
                <CardContent className="flex flex-wrap items-center gap-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border bg-white">
                    {image && (
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-contain"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate font-medium">{slide.title}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      {slide.product?.name ?? slide.category?.name}
                    </p>
                    <Badge
                      variant={
                        status === "En portada" ? "success" : "secondary"
                      }
                    >
                      {status}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        return setDialog({ open: true, slide: slide });
                      }}
                    >
                      <PencilIcon className="size-3.5" />
                      <span>Editar</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={save.isPending}
                      onClick={() => {
                        return toggle(slide);
                      }}
                    >
                      {slide.active ? "Desactivar" : "Activar"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      aria-label="Eliminar anuncio"
                      onClick={() => {
                        return setDeleting(slide);
                      }}
                    >
                      <Trash2Icon className="size-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ul>
      <Dialog
        open={dialog.open}
        onOpenChange={(open) => {
          setDialog((prev) => {
            return { ...prev, open: open };
          });
        }}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {dialog.slide ? "Editar anuncio" : "Nuevo anuncio"}
            </DialogTitle>
          </DialogHeader>
          <HeroSlideForm
            slide={dialog.slide}
            onDone={() => {
              setDialog((prev) => {
                return { ...prev, open: false };
              });
            }}
          />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="¿Eliminar este anuncio?"
        description={`«${deleting?.title ?? ""}» se eliminará de forma permanente.`}
        confirmLabel="Eliminar"
        destructive
        pending={remove.isPending}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, {
            onSuccess: () => {
              return setDeleting(null);
            },
          });
        }}
      />
    </div>
  );
};

export default HeroSlidesPage;
