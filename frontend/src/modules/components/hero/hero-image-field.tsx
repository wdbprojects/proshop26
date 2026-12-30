"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { ImageKitAuthenticatorType } from "@/config/type-schemas";
import { apiFetch } from "@/lib/api";
import { upload } from "@imagekit/next";
import Image from "next/image";
import { ChangeEvent, useState } from "react";

const MAX_BYTES = 5 * 1024 * 1024;

const HeroImageField = ({
  url,
  onChange,
}: {
  url: string;
  onChange: (url: string, fileId: string) => void;
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_BYTES) {
      toast.add({ type: "error", title: "La imagen supera los 5MB" });
      return;
    }
    setUploading(true);
    try {
      const auth = await apiFetch<ImageKitAuthenticatorType>(
        "/api/hero-slides/manage/imageKit/auth",
        { method: "GET" },
      );
      const result = await upload({
        file: file,
        fileName: file.name,
        folder: "/hero",
        token: auth.token,
        expire: auth.expire,
        signature: auth.signature,
        publicKey: auth.publicKey,
      });
      onChange(result.url ?? "", result.fileId ?? "");
    } catch (err) {
      console.error("Hero image upload failed", err);
      toast.add({ type: "error", title: "No se pudo subir la imagen" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {url && (
        <div className="relative h-32 w-full overflow-hidden rounded-xl border bg-white">
          <Image
            src={url}
            alt=""
            fill
            sizes="480px"
            className="object-contain"
          />
        </div>
      )}
      <div className="flex items-center gap-2">
        <Input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={handleFile}
          aria-label="Subir imagen del anuncio"
        />
        {uploading && <Spinner />}
        {url && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              return onChange("", "");
            }}
          >
            Quitar
          </Button>
        )}
      </div>
    </div>
  );
};

export default HeroImageField;
