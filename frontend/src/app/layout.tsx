import type { Metadata } from "next";
import { Roboto, Oxanium } from "next/font/google";
import "./globals.css";
import Providers from "@/app/providers";
import { cn } from "@/lib/utils";
import { BRAND_NAME } from "@/config/brand";
import { SITE_URL } from "@/config/site";
import { robotsMeta } from "@/lib/seo";

const DESCRIPTION =
  "Compre en línea con descuento. Servicio al cliente post-venta por chat y video llamada.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: BRAND_NAME, template: `%s | ${BRAND_NAME}` },
  description: DESCRIPTION,
  robots: robotsMeta,
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
    locale: "es_BO",
    title: BRAND_NAME,
    description: DESCRIPTION,
  },
};

const robotoHeading = Roboto({
  subsets: ["latin"],
  variable: "--font-heading",
});

const oxanium = Oxanium({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={cn("font-sans", oxanium.variable, robotoHeading.variable)}
    >
      <body className={`antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
