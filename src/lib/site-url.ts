/**
 * URL pública del sitio (sin barra final). Se usa en back_urls y webhook de
 * Mercado Pago, sitemap, robots y JSON-LD. En producción debe definirse
 * `NEXT_PUBLIC_APP_URL`; el fallback sólo sirve para desarrollo local.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
).replace(/\/+$/, "");
