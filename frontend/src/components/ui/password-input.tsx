"use client";

import { ComponentProps, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { EyeIcon, EyeOffIcon } from "lucide-react";

const PasswordInput = ({
  className,
  ...props
}: Omit<ComponentProps<"input">, "type">) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        className={cn("pr-10", className)}
        {...props}
      />
      <button
        type="button"
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-pressed={visible}
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-[-8] flex w-10 items-center rounded-r-2xl outline-none focus-visible:ring-3"
        onClick={() => {
          return setVisible((value) => {
            return !value;
          });
        }}
      >
        {visible ? (
          <EyeOffIcon className="size-4" />
        ) : (
          <EyeIcon className="size-4" />
        )}
      </button>
    </div>
  );
};

export default PasswordInput;
