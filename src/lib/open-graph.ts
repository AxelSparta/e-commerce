import type { Metadata } from "next";

/**
 * Datos de Open Graph comunes a todo el sitio. Una página que define su propio
 * `openGraph` reemplaza el del layout entero, así que tiene que incluirlos.
 */
export const OPEN_GRAPH_BASE = {
  type: "website",
  siteName: "AXL Forge",
  locale: "es_AR",
} satisfies Metadata["openGraph"];
