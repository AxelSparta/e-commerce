# Fase 3 — Optimización y Auditoría

Fecha: 14 de julio de 2026

## Resumen

Implementación completa de la Fase 3 del roadmap: optimización de rendimiento, SEO técnico, accesibilidad, centralización de esquemas Zod y robustecimiento de webhooks de Clerk.

---

## 1. SEO Técnico

### Problema detectado
- Sin `sitemap.xml` — los motores de búsqueda no descubrían productos.
- Sin `robots.txt` — sin control de rastreo ni referencia al sitemap.
- Las páginas de detalle de producto usaban metadata global genérica (`title: "AXL Forge | High Performance Hardware"` en todos los productos).
- Sin structured data (JSON-LD) para rich snippets en Google.

### Implementación

| Archivo | Cambio |
|---|---|
| `src/app/sitemap.ts` | Sitemap dinámico con URLs de homepage, listing y cada producto del catálogo |
| `src/app/robots.ts` | Robots.txt con reglas básicas + referencia al sitemap |
| `src/app/products/[slug]/page.tsx` | `generateMetadata()` con title y description por producto + Open Graph tags |
| `src/components/products/ProductJsonLd.tsx` | Componente JSON-LD con schema.org/Product (nombre, descripción, precio, disponibilidad, categoría) |

### Por qué
- `sitemap.ts` dinámico: al agregar/quitar productos, el sitemap se actualiza automáticamente.
- `generateMetadata` en detalle: cada página de producto tiene título y descripción únicos para SEO on-page.
- JSON-LD: Google usa structured data para rich snippets (precio, disponibilidad, estrellas) en resultados de búsqueda.
- `robots.ts`: Next.js genera `/robots.txt` automáticamente; bloqueamos `/dashboard/`, `/api/` y `/checkout/`.

---

## 2. Accesibilidad (a11y)

### Problema detectado
- Botones icon-only sin `aria-label`: `Eye` en ProductCard, `ShoppingCart` en AddToCartButton con `showText=false`, redes sociales en Footer, botones de cantidad en CartDrawer, `Trash2` en formulario admin.
- Estrellas de rating decorativas sin `aria-hidden` — lectores de pantalla leían "star star star..." sin contexto.

### Implementación

| Archivo                                         | Cambio                                                                                                                                  |
| -------------------------------------------------| -----------------------------------------------------------------------------------------------------------------------------------------|
| `src/components/ProductCard.tsx`                | `aria-label="Ver detalle del producto"` en botón `Eye`                                                                                  |
| `src/components/products/AddToCartButton.tsx`   | `aria-label` dinámico cuando `showText=false`                                                                                           |
| `src/components/Footer.tsx`                     | `aria-label` en cada red social (GitHub, Twitter, Instagram, Youtube) + `aria-hidden` en iconos                                         |
| `src/components/cart/CartDrawer.tsx`            | `aria-label` en botones `-` (Disminuir cantidad), `+` (Aumentar cantidad), `Trash2` (Eliminar producto)                                 |
| `src/components/products/ProductFormDialog.tsx` | `aria-label="Eliminar imagen"` y `aria-label="Eliminar variante"` en botones `Trash2`                                                   |
| `src/app/products/[slug]/page.tsx`              | `aria-hidden="true"` en estrellas decorativas + `role="img"` con `aria-label` con texto "Valoración: X de 5 estrellas" en el contenedor |

### Por qué
- WCAG 2.2 criterio 4.1.2 (Name, Role, Value): todo elemento interactivo debe tener un nombre accesible.
- Iconos decorativos deben marcarse con `aria-hidden="true"` para que lectores de pantalla los ignoren.
- La información de rating se provee en texto alternativo en lugar de depender de estrellas visuales.

---

## 3. Rendimiento — Imágenes (LCP)

### Problema detectado
- **5 instancias de `unoptimized`** en imágenes de productos (catálogo, detalle, carrito, checkout) — anulaban el pipeline de optimización de Next.js (redimensionamiento, conversión WebP/AVIF).
- **Sin `sizes`** en ningún `next/image` — forzaba `100vw` generando imágenes más grandes de lo necesario.
- **`<img>` nativo** en `ProductTable.tsx` — sin optimización de Next.js.
- **Sin `formats`** en `next.config.ts` — no se generaban automáticamente WebP/AVIF.

### Implementación

| Archivo | Cambio |
|---|---|
| `src/components/ProductCard.tsx` | Eliminado `unoptimized`, agregado `sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"` |
| `src/app/products/[slug]/page.tsx` | Eliminado `unoptimized` de main image y thumbnails, agregado `sizes` responsivo |
| `src/components/cart/CartDrawer.tsx` | Eliminado `unoptimized`, agregado `sizes="80px"` |
| `src/app/checkout/CheckoutForm.tsx` | Eliminado `unoptimized`, agregado `sizes="64px"` |
| `src/components/products/ProductTable.tsx` | Reemplazado `<img>` por `<Image>` de Next.js con `fill` y `sizes="40px"` |
| `next.config.ts` | Agregado `images.formats: ["image/avif", "image/webp"]` |

### Por qué
- `unoptimized`: desactiva toda la optimización automática de Next.js (compresión, cambio de formato, redimensionamiento). Al quitarlo, Next.js genera imágenes en WebP/AVIF y las redimensiona al tamaño exacto necesario.
- `sizes`: informa al navegador qué tamaño ocupará la imagen en cada viewport, permitiendo descargar la versión más pequeña posible.
- `formats`: habilita la conversión automática a WebP y AVIF (formatos modernos con mejor compresión que JPEG/PNG).
- `fill` + `relative`: Next.js Image requiere un contenedor con `position: relative` para calcular dimensiones.

---

## 4. Arquitectura — Centralización de esquemas Zod

### Problema detectado
- 3 esquemas Zod definidos inline dentro de componentes (`ProfileForm.tsx`, `AddressDialog.tsx`, `ProductFormDialog.tsx`).
- No reutilizables desde Server Actions o validación server-side.
- Sin carpeta dedicada para validaciones.

### Implementación

| Archivo | Contenido |
|---|---|
| `src/lib/validations/index.ts` | Re-export centralizado de todos los esquemas |
| `src/lib/validations/profile.ts` | `profileSchema` — validación de nombre de perfil |
| `src/lib/validations/address.ts` | `addressSchema` — validación de dirección (calle, número, ciudad, etc.) |
| `src/lib/validations/product.ts` | `productSchema` — validación completa de producto con imágenes y variantes |

### Componentes actualizados
- `src/components/profile/ProfileForm.tsx`: importa `profileSchema` desde `@/lib/validations/profile`
- `src/components/profile/AddressDialog.tsx`: importa `addressSchema` desde `@/lib/validations/address`
- `src/components/products/ProductFormDialog.tsx`: importa `productSchema` desde `@/lib/validations/product`

### Por qué
- **DRY**: los esquemas son la fuente única de verdad; pueden reutilizarse en Server Actions, API routes y tests.
- **Mantenibilidad**: cambiar una validación se hace en un solo lugar.
- **Desacoplamiento**: los componentes no definen su propia validación, la importan.
- **Escalabilidad**: nuevos esquemas (checkout, filtros, webhooks) se agregan como archivos separados en la misma carpeta.

---

## 5. Webhooks de Clerk

### Problema detectado
- Sin `console.info` para logging de eventos — difícil debuggear en producción.
- Sin manejo de eventos no soportados (silent fallo).
- Sin casos explícitos en el switch para eventos conocidos.
- Error `500` (throw) vs `500` (Response) inconsistente.

### Implementación

| Archivo | Cambio |
|---|---|
| `src/app/api/webhooks/clerk/route.ts` | Agregado `console.info` con eventos + id para trazabilidad |
| | Switch explícito con casos `user.created`, `user.updated`, `user.deleted`, `default` |
| | Error `500` con `Response` en lugar de `throw` |
| | Logging de eventos no manejados en `default` |

### Por qué
- **Observabilidad**: cada evento queda registrado con su tipo e ID para debugging.
- **Manejo explícito**: un `switch` hace visible qué eventos se manejan y cuáles no.
- **Graceful degradation**: eventos desconocidos no rompen el webhook, solo se loguean.
- **Nota**: no se agregó `export const runtime = "nodejs"` porque es incompatible con `nextConfig.cacheComponents` (Next.js 16).

---

## Archivos creados

```
src/app/sitemap.ts                          (nuevo)
src/app/robots.ts                           (nuevo)
src/components/products/ProductJsonLd.tsx    (nuevo)
src/lib/validations/index.ts                (nuevo)
src/lib/validations/profile.ts              (nuevo)
src/lib/validations/address.ts              (nuevo)
src/lib/validations/product.ts              (nuevo)
```

## Archivos modificados

```
src/app/products/[slug]/page.tsx             (metadata + JSON-LD + a11y + sizes)
src/app/products/page.tsx                    (metadata removida por incompatibilidad con cacheComponents)
src/app/api/webhooks/clerk/route.ts          (logging + switch explícito)
src/components/ProductCard.tsx               (a11y + sizes)
src/components/Footer.tsx                    (a11y)
src/components/cart/CartDrawer.tsx           (a11y + sizes)
src/components/products/AddToCartButton.tsx  (a11y)
src/components/products/ProductFormDialog.tsx (a11y + import schema)
src/components/products/ProductTable.tsx     (Image nativo → Next Image)
src/components/profile/ProfileForm.tsx       (import schema)
src/components/profile/AddressDialog.tsx     (import schema)
src/app/checkout/CheckoutForm.tsx            (sizes)
next.config.ts                               (formats: avif + webp)
```

## Verificación

- ✅ `pnpm lint` — solo warnings de skills externos (`.agents/`) y `dangerouslySetInnerHTML` (JSON-LD, patrón recomendado por Next.js)
- ✅ `pnpm build` — compilación exitosa, 41 páginas generadas, Partial Prerendering activo

## Estado del roadmap

| Item                                             | Estado                  |
| --------------------------------------------------| -------------------------|
| Cache Components + PPR                           | ✅ Completado (anterior) |
| Directiva `'use cache'`                          | ✅ Completado (anterior) |
| SEO Técnico (sitemap, robots, metadata, JSON-LD) | ✅ Completado            |
| Accesibilidad (alt texts, aria-label)            | ✅ Completado            |
| Optimización de imágenes (LCP)                   | ✅ Completado            |
| Centralizar esquemas Zod                         | ✅ Completado            |
| Webhooks Clerk robustos                          | ✅ Completado            |
| Estandarizar respuestas Server Actions           | ✅ Completado (anterior) |
