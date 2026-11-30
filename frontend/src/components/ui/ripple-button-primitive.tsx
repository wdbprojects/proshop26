"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { ripple } from "@/lib/ripple";

export function RippleButtonPrimitive({
  noRipple,
  onPointerDown,
  ...props
}: ButtonPrimitive.Props & {
  noRipple?: boolean;
}) {
  return (
    <ButtonPrimitive
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!noRipple) ripple(event);
      }}
      {...props}
    />
  );
}
