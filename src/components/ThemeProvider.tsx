"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * El tema se aplica con un script antes de pintar; `suppressHydrationWarning`
 * en <html> cubre la diferencia de clase. No hay que esperar al montaje para
 * dibujar los hijos: así el servidor mandaba todas las páginas vacías.
 */
export function ThemeProvider(
  props: React.ComponentProps<typeof NextThemesProvider>,
) {
  return <NextThemesProvider {...props} />;
}
