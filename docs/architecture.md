# Arquitectura

## 1. Propósito
AXL Forge es un e-commerce de hardware construido con Next.js 16 App Router. Este documento resume cómo está organizado el proyecto, cómo viajan los datos y qué decisiones técnicas condicionan el desarrollo. Las convenciones de código y los comandos están en `AGENTS.md`.

## 2. Stack principal
- **Framework:** Next.js 16 con React Server Components por defecto, React Compiler, Cache Components y PPR.
- **Lenguaje:** TypeScript estricto.
- **Estilos:** Tailwind CSS 4, shadcn/ui, `tw-animate-css` y tokens OKLCH en `src/app/globals.css`.
- **Auth:** Clerk, con middleware en `src/proxy.ts` y webhook en `/api/webhooks/clerk`.
- **Datos:** Prisma 7 con cliente generado en `src/generated/prisma`, conectado a Neon PostgreSQL mediante `PrismaNeon`.
- **Pagos:** Mercado Pago Checkout Pro (SDK `mercadopago` server-side), en sandbox.
- **Formularios:** React Hook Form + Zod (`src/lib/validations/`) + Server Actions.
- **Tooling:** Biome para lint y formato, y `tsx` para scripts. Todavía no hay tests automatizados ni CI.

## 3. Capas y directorios
```text
src/
  app/            Rutas App Router: tienda, /profile, /checkout, (dashboard)/dashboard, /api/webhooks
  actions/        Server Actions: cart, order, user, admin.{products,categories,orders}
  services/       Reglas de negocio: address, cart, category, order, payment, product, user, admin
  repositories/   Único lugar que usa Prisma
  components/     UI compartida: ui/ (shadcn), products/, profile/, cart/, dashboard/, icons/
  hooks/          use-cart.tsx (estado del carrito en el cliente)
  lib/            Singletons y utilidades: prisma, mercadopago, auth, errors, cache-tags, site-url, validations/
  types/          Tipos derivados de Prisma, serializados para el cliente
  generated/      Prisma Client generado (no editar)
  prisma/         Schema, migraciones y seed
  proxy.ts        Middleware de Clerk + RBAC de /dashboard
```

## 4. Flujo de datos
Los componentes sólo presentan datos. Los servicios tienen las reglas de negocio: validaciones, cálculos, ownership y transiciones de estado. Los repositorios aíslan las consultas a Prisma. Así cada capa se puede probar por separado y las páginas y acciones quedan livianas.

### Lecturas
Server Component → Service → Repository → Prisma

- `src/app/products/page.tsx` y `src/app/products/[slug]/page.tsx` leen el catálogo con `productService` y `categoryService`, que están cacheados (ver 8).
- `src/app/profile/page.tsx` y `src/app/profile/orders/page.tsx` leen el perfil, las direcciones y las órdenes del usuario autenticado.
- Las páginas del dashboard leen con los servicios y usan `connection()` para renderizarse por request.

### Mutaciones
UI cliente → Server Action → Service → Repository → Prisma → `revalidatePath` / `updateTag`

- Las acciones devuelven `{ success, data?, error? }` y capturan errores con `try/catch`.
- Los errores de negocio que el usuario tiene que ver se lanzan como `BusinessError` (`src/lib/errors.ts`). `toActionError` los devuelve tal cual y reemplaza el resto por un mensaje genérico.

### Route Handlers
- `/api/webhooks/clerk`: sincroniza `User` (email y nombre).
- `/api/webhooks/mercadopago`: confirma pagos (ver `docs/checkout-flow.md`).

## 5. Estado de los dominios
### Catálogo
- Listado con filtros por categoría, rango de precio y búsqueda.
- Detalle por slug con galería, variantes, reseñas, `generateMetadata` y JSON-LD.
- Las reseñas sólo se muestran: no hay creación ni moderación (Fase 5).

### Carrito
- Persistido en la DB para usuarios autenticados: agregar, cambiar cantidades, quitar y vaciar.
- Drawer en la navegación y contador en tiempo real (`use-cart.tsx`).
- El servidor valida stock, cantidad (1 a 99) y que la variante pertenezca al producto. `CartItem` es único por `(cartId, productId, variantId)`.

### Checkout y órdenes
- Flujo de dos pasos (dirección y pago) con redirección a Mercado Pago, webhook idempotente y descuento de stock al confirmar. Detalle en `docs/checkout-flow.md`.
- "Mis pedidos" en `/profile/orders`.

### Perfil
- Edición básica del usuario y CRUD de direcciones.

### Admin (`/dashboard`)
- Overview con métricas (órdenes, revenue, productos activos, usuarios).
- CRUD de productos con imágenes y variantes, y activar o desactivar.
- Las imágenes se suben del navegador directo a Cloudinary: `createImageUploadSignatureAction` (con `requireAdmin()`) firma la subida en `imageService` y `src/lib/upload-image.ts` manda el archivo. En `ProductImage.imageUrl` se guarda la URL. `next.config.ts` sólo acepta imágenes de `placehold.co` y de la cuenta `CLOUDINARY_CLOUD_NAME`.
- Órdenes paginadas con filtro por estado y transiciones (`PENDING` → `CANCELLED`, `PAID` → `SHIPPED`/`CANCELLED`).
- CRUD de categorías jerárquicas, que rechaza ciclos.
- Listado de usuarios, sin edición.
- Moderación de reseñas en `/dashboard/resenas`.
- `Order.reviewNote` avisa lo que hay que revisar a mano: sobreventa, devolución parcial o contracargo de una orden enviada.

### Reseñas y favoritos
- Reseñar exige una orden `PAID` o `SHIPPED` con el producto. El detalle es estático: el estado de cada usuario (favorito, reseña propia) se pide desde el cliente.

### Armá tu PC (`/arma-tu-pc`)
- Pasos y reglas en `src/lib/pc-builder.ts`. Usa `Product.socket` y `Product.memoryType`; si falta el dato, no descarta la pieza.

### Emails
- `emailService` usa la API de Resend al confirmar un pago. Nunca lanza, para no provocar reintentos del webhook.

## 6. Autenticación y RBAC
- `auth()` de Clerk es la fuente de identidad en páginas, acciones y servicios.
- **El rol vive sólo en la tabla `User`** (`USER` o `ADMIN`). Un admin se asigna en la DB. Clerk `public_metadata.role` no se usa, y el webhook de Clerk sincroniza email y nombre, nunca el rol.
- `src/proxy.ts` protege la página `/dashboard`: consulta el rol con `userService` y redirige si no es `ADMIN`. Deja pasar los POST de Server Actions, porque un redirect ahí rompe el cliente.
- Por eso **cada Server Action admin llama a `requireAdmin()`** (`src/lib/auth.ts`): las Server Actions son endpoints POST invocables desde cualquier ruta.

## 7. Sistema de UI
- `src/app/layout.tsx` compone la navegación global, el tema y el toaster (`sonner`).
- Línea visual con superficies redondeadas y tokens OKLCH. Fuentes Inter y JetBrains Mono con `next/font`.
- Los textos visibles están en español.

## 8. Caché
- Cache Components y PPR activos. Las lecturas del catálogo en `productService` y `categoryService` usan `use cache` con `cacheLife` y `cacheTag`.
- Tags en `src/lib/cache-tags.ts`: `products` y `categories`. Las lecturas de productos llevan los dos, porque incluyen el nombre de la categoría.
- Invalidación:
  - En Server Actions admin, con `updateTag`: el admin ve su cambio en la próxima respuesta.
  - En el webhook de Mercado Pago, cuando cambia el stock, con `revalidateTag(tag, { expire: 0 })`.
- Las lecturas que tienen que ser frescas no se cachean: el carrito, las órdenes y `productService.getProductForAdmin`, que precarga el formulario de edición.
- En `pnpm dev` la caché casi no retiene datos. Para probar la invalidación hay que usar `pnpm build && pnpm start`.

## 9. Restricciones arquitectónicas
- No usar Prisma fuera de repositorios ni instanciar `PrismaClient` fuera de `src/lib/prisma.ts`.
- No poner reglas de negocio en componentes ni en acciones.
- No saltear los servicios desde acciones o páginas.
- Mantener las features como slices verticales chicos.

## 10. Riesgos y deuda visible
- **Tests sólo de servicios y utilidades.** No hay E2E. El CI no compila: `src/lib/mercadopago.ts` lanza un error al importarse si falta `MERCADOPAGO_ACCESS_TOKEN`, así que un build de CI necesita secretos.
- **Imágenes huérfanas:** cerrar el formulario sin guardar deja en Cloudinary lo ya subido. Al guardar sí se borran las imágenes quitadas.
- **Stock sin reserva:** dos compras simultáneas del último ítem pueden terminar en sobreventa; queda registrada para revisión manual.
- **`proxy.ts`** consulta la DB en cada request a `/dashboard`.

## 11. Prioridad recomendada
1. Probar el envío real de emails y el QA con sesión iniciada.
2. Playwright para el flujo de compra y rate limiting.

El orden y el estado actualizados están en `docs/roadmap.md`.

---
_Última actualización: 22 de diciembre de 2026_
