import type { Metadata } from "next";
import { DemoBanner } from "@/components/DemoBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { Suspense } from "react";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { CartProvider } from "@/hooks/use-cart";
import { OPEN_GRAPH_BASE } from "@/lib/open-graph";
import { SITE_URL } from "@/lib/site-url";

import { Inter, JetBrains_Mono } from "next/font/google";

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Convierte en absolutas las URLs de las imágenes, como exige Open Graph.
  metadataBase: new URL(SITE_URL),
  title: "AXL Forge | High Performance Hardware",
  description:
    "Tienda demo de hardware y PC gamer: componentes, armador de PC que filtra piezas compatibles, carrito y pagos de prueba con Mercado Pago.",
  // Sin título ni descripción: Next usa los de cada página.
  openGraph: OPEN_GRAPH_BASE,
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${jetBrainsMono.className} ${inter.variable} antialiased flex flex-col min-h-screen`}
      >
        {/* ClerkProvider lee la ruta: en las dinámicas no se conoce al compilar. */}
        <Suspense fallback={null}>
          <ClerkProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <CartProvider>
                <DemoBanner />
                <Suspense
                  fallback={<div className="h-16 border-b border-border/40" />}
                >
                  <Navbar />
                </Suspense>
                <main className="flex-1">
                  <Suspense fallback={<div className="min-h-screen" />}>
                    {children}
                  </Suspense>
                </main>
                <Footer />
                <Toaster />
              </CartProvider>
            </ThemeProvider>
          </ClerkProvider>
        </Suspense>
      </body>
    </html>
  );
}
