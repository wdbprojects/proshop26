"use client";

import { TanstackProvider } from "@/components/tanstack-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toast";
import { LayoutPropsMain } from "@/config/types";
import NextTopLoader from "nextjs-toploader";

const Providers = ({ children }: LayoutPropsMain) => {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      disableTransitionOnChange
    >
      <div>
        <NextTopLoader showSpinner={false} color="#FF6A00" />
        <TanstackProvider>{children}</TanstackProvider>

        <Toaster />
      </div>
    </ThemeProvider>
  );
};
export default Providers;
