# AXL Forge - Roadmap Estratégico

Este documento resume el estado real del proyecto y los siguientes slices recomendados para avanzar el MVP sin abrir demasiados frentes en paralelo.

## Estado del proyecto al 13 de octubre de 2026

| Módulo | Estado | Notas |
| --- | --- | --- |
| Infraestructura | Completado | Next.js 16, Prisma + Neon, Tailwind 4, Biome. |
| Autenticación | Completado | Clerk, webhook y RBAC en middleware. |
| Perfil de usuario | Completado | Perfil básico y CRUD de direcciones funcional. |
| Catálogo base | Completado | Listado, búsqueda (Enter-only), filtros y detalle por slug funcional. |
| Carrito | Completado | Carrito V1 autenticado con persistencia en DB, contador en tiempo real y UI fluida. |
| Checkout y pagos | Completado con deuda | Flujo end-to-end con Mercado Pago, webhook idempotente, control de stock y una sola orden pendiente por usuario. Las devoluciones son manuales desde el panel de MP. Falta resolver por qué MP no envía webhooks (4.9.4). |
| Dashboard admin | Completado | CRUD de productos, órdenes, categorías y listado de usuarios. Server Actions protegidas con `requireAdmin()`. |
| Hardening post-auditoría | En curso | 4.9.1, 4.9.2 y 4.9.3 resueltos y con QA manual; faltan 4.9.4–4.9.6. |
| PC Builder | Pendiente | No iniciado. |

## Objetivos de ingeniería
1. Mantener el flujo `Action -> Service -> Repository -> Prisma`.
2. Priorizar Server Components para lecturas y acciones server-side para mutaciones.
3. Sostener RBAC estricto en servidor.
4. Entregar slices verticales pequeñas que acerquen el MVP a una compra real.

## Fase 1 - Cerrar el core comercial (Completada)

### Ya resuelto
- Auth con Clerk y sincronización de usuarios.
- Gestión de perfil y direcciones.
- Página de catálogo con búsqueda optimizada y filtros sin bugs de estado.
- Página de detalle de producto por `slug` con variantes tipadas.
- **Cart V1 autenticado**: Sincronización con DB, drawer lateral, gestión de cantidades y feedback visual.
- **Limpieza técnica**: Tipado estricto extraído de Prisma y resolución de errores de hidratación/serialización.

## Fase 2 - Checkout y órdenes (Completada)
- [x] Selección de dirección usando las direcciones del perfil.
- [x] Resumen de orden con subtotales (con soporte para Decimals ya normalizados).
- [x] Integración con Mercado Pago en modo sandbox.
- [x] Creación de `Order` y `OrderItem` al confirmar pago.
- [x] Pantalla "Mis pedidos" en perfil.

## Fase 3 - Optimización y Auditoría (Completada) ✅
- [x] **Rendimiento y Cache**:
    - [x] Activar Next.js 16 Cache Components y PPR.
    - [x] Implementar directiva `'use cache'` en servicios de lectura.
    - [x] Optimizar carga de imágenes (LCP) y prioridad — `unoptimized` eliminado, `sizes` agregado, `formats` configurado.
- [x] **SEO Técnico**:
    - [x] Implementar Structured Data (JSON-LD) para productos — componente `ProductJsonLd`.
    - [x] Generación dinámica de metadatos — `generateMetadata` en detalle de producto con OG tags.
    - [x] Configurar `sitemap.ts` dinámico y `robots.ts`.
- [x] **Accesibilidad (a11y)**:
    - [x] Corregir textos alt en categorías — ya existían.
    - [x] Añadir nombres accesibles a iconos y botones — `aria-label` en ProductCard, Footer, CartDrawer, ProductFormDialog, AddToCartButton.
- [x] **Arquitectura y Seguridad**:
    - [x] Centralizar esquemas de Zod en `src/lib/validations/` — profile, address, product.
    - [x] Sincronización robusta con Webhooks de Clerk — logging, switch explícito, manejo de eventos no soportados.
    - [x] Estandarizar respuestas de Server Actions y serialización — completado en fase anterior.
- [x] Documentación: `last_changes/FASE3.md`

> Nota de auditoría: el JSON-LD de `ProductJsonLd` no escapa `<` y `pnpm lint` falla (ver 4.9.5).

## Fase 4 - Operaciones admin (Completada)

### Slicing vertical — 8 tareas ejecutables en orden

#### 4.1 Layout del dashboard + navegación ✅
- [x] Crear `(dashboard)/layout.tsx` con sidebar (Overview, Productos, Órdenes, Categorías, Usuarios) responsive.
- [x] Sidebar con detección de ruta activa, versión mobile con overlay.
- [x] El acceso admin ya existía desde perfil vía "Panel de Control".

#### 4.2 Dashboard — métricas de overview ✅
- [x] Agregar `getMetrics()` a `order.repository.ts` (total órdenes por status, revenue, órdenes recientes).
- [x] Agregar `getCount()` a `product.repository.ts` y `user.repository.ts`.
- [x] Crear `admin.service.ts` que orqueste las métricas.
- [x] Renderizar dashboard page con cards de KPIs (órdenes hoy, revenue total, productos activos, usuarios).

#### 4.3 CRUD de productos — capa de datos (repository + service) ✅
- [x] Agregar `findById`, `create`, `update`, `toggleActive` a `product.repository.ts`.
- [x] Agregar métodos correspondientes en `product.service.ts` (sin cache en mutaciones).
- [x] Agregar `findBySlug` a `category.repository.ts` y exponerlo en `category.service.ts`.

#### 4.4 CRUD de productos — server actions + UI ✅
- [x] Crear `admin.products.actions.ts` con `createProductAction`, `updateProductAction`, `toggleProductAction`.
- [x] Crear `src/app/(dashboard)/dashboard/productos/page.tsx` — tabla paginada con acciones.
- [x] Crear formulario de producto (create/edit) con React Hook Form + Zod, subida de imágenes y variantes.

#### 4.5 Gestión de órdenes — capa de datos (repository + service) ✅
- [x] Agregar `findAll(filters)` con paginación a `order.repository.ts`.
- [x] Agregar `updateOrderStatus(orderId, status)` a `order.service.ts` (PENDING→CANCELLED, PAID→SHIPPED, PAID→CANCELLED).

#### 4.6 Gestión de órdenes — server actions + UI ✅
- [x] Crear `admin.orders.actions.ts` con `getOrdersAction`, `updateOrderStatusAction`.
- [x] Crear `src/app/(dashboard)/dashboard/ordenes/page.tsx` — tabla paginada con filtros por status.
- [x] Agregar botones de transición de estado con confirmación (`sonner` toast).

#### 4.7 CRUD de categorías ✅
- [x] Agregar `create`, `update`, `delete`, `findById` a `category.repository.ts` y `category.service.ts`.
- [x] Crear `admin.categories.actions.ts`.
- [x] Crear `src/app/(dashboard)/dashboard/categorias/page.tsx` — tabla + formulario inline o dialog.

#### 4.8 Gestión de usuarios (admin) ✅
- [x] Agregar `findAll()` a `user.repository.ts`.
- [x] Crear `admin.users.actions.ts` con `getUsersAction`.
- [x] Crear `src/app/(dashboard)/dashboard/usuarios/page.tsx` — tabla de usuarios (sin edición sensible).

## Fase 4 — Completa ✅
El dashboard admin tiene CRUD completo de productos, órdenes, categorías y listado de usuarios.

## Fase 4.9 - Hardening post-auditoría (Pendiente, prioridad antes de Fase 5)

Resultado de la auditoría del 13 de octubre de 2026 sobre `src/` y `docs/`. Ordenado por severidad; cada bloque es un slice vertical chico.

#### 4.9.1 P0 — Autorización en Server Actions admin
`src/proxy.ts` sólo protege la *página* `/dashboard`. Las Server Actions son endpoints POST invocables desde cualquier ruta, y las de `src/actions/admin.*.actions.ts` sólo validan `userId`: **cualquier usuario logueado puede crear/editar productos y categorías, cambiar estados de órdenes y listar todos los usuarios (emails incluidos)**.
- [x] Crear helper `requireAdmin()` en `src/lib/auth.ts` que resuelva `auth()` + rol en DB y lance `Error("No autorizado")`.
- [x] Usarlo en todas las acciones de `admin.products`, `admin.categories`, `admin.orders`, `admin.users`.
- [x] Unificar respuesta `{ success, data?, error? }` (hoy los `get*Action` y el chequeo de auth lanzan en vez de devolver error).
- [x] QA manual: invocar una acción admin con un usuario `USER` y verificar rechazo. (15/11/2026: toast "No autorizado" y sin cambios en DB. Requirió que `proxy.ts` deje pasar los POST de Server Actions en `/dashboard`; antes el redirect rompía el cliente.)

#### 4.9.2 P0 — Integridad del pago (webhook Mercado Pago)
- [x] `orderService.confirmPayment` debe ser idempotente: sólo transicionar `PENDING → PAID` (hoy puede pasar `CANCELLED`/`SHIPPED` a `PAID` y vaciar el carrito en cada reintento del webhook).
- [x] Validar que `transaction_amount` y moneda del pago coincidan con `Order.totalAmount` antes de confirmar.
- [x] `timingSafeEqual` lanza si los buffers tienen distinto largo → hoy responde 500 ante firmas malformadas; comparar largo antes y devolver 401.
- [x] Manejar estados `rejected`/`cancelled`/`refunded` (marcar orden o registrar evento).
- [x] QA manual: reenviar un webhook `approved` ya procesado y uno con monto alterado; verificar que la orden y el carrito no cambien. (15/11/2026, pago sandbox `189870802422`: monto alterado → orden sigue `PENDING`; monto correcto → `PAID` + carrito vacío; reenvío → sin cambios; firma inválida → 401.)

#### 4.9.3 P0 — Stock y validaciones de checkout/carrito
- [x] Validar stock (producto o variante) en `addToCart`, `updateQuantity` y `createOrderFromCart`.
- [x] Descontar stock en la misma transacción que `PENDING → PAID` y devolverlo al cancelar una orden `PAID`. Sin reserva: si otra compra se lleva el stock entre el checkout y el pago, se loguea la sobreventa para revisión manual (reservar al crear la orden requiere antes resolver las órdenes `PENDING` duplicadas de 4.9.4).
- [x] Validar `quantity` entero entre 1 y 99 en server (Zod, `src/lib/validations/cart.ts`) y que `variantId` pertenezca al `productId`.
- [x] Validar que `addressId` pertenezca al usuario en `createOrderFromCart`.
- [x] Agregar constraint único `(cartId, productId, variantId)` en `CartItem` con `NULLS NOT DISTINCT` (migración `20261122120000_cart_item_unique`, fusiona duplicados existentes).
- [x] QA manual (24/11/2026, orden `ade84046…`, pago sandbox `190394369003`, 3 × "Placa madre" con stock 3):
  - [x] Pagar con el stock justo → orden `PAID` y stock 3 → 0. MP no envió el webhook (no llegó al túnel), así que se simuló firmado contra `localhost:3000`.
  - [x] Reenviar el webhook → 200, el stock no volvió a bajar.
  - [x] Cancelar la orden `PAID` desde el admin → `CANCELLED` y stock 0 → 3. En MP el pago sigue `approved`, sin devolución.
  - [x] Superar el stock desde el carrito → toast "Sólo quedan N unidades…" (probado por el usuario).
  - [x] `addressId` de otro usuario y uno inexistente → "La dirección de envío no es válida", sin crear orden. Probado contra `orderService.createOrderFromCart` (la acción devuelve ese mensaje tal cual), no desde la UI.

#### 4.9.4 P1 — Bugs funcionales del checkout
- [x] `src/app/checkout/page.tsx` redirigía a `/cart?inactive=1` (404). Ahora muestra un aviso con los productos inactivos y un botón a `/products`.
- [x] El redirect a sign-in usaba `?redirect=`; ahora usa `redirect_url` (checkout y Mis Pedidos).
- [x] Cada clic en "Ir a Mercado Pago" creaba una nueva orden `PENDING`. Ahora `orderRepository.upsertPendingForUser` reutiliza la orden `PENDING` sin pago del usuario, y la preferencia vence a la hora.
- [x] Eliminada `src/app/api/checkout/preference/route.ts` (y `createOrderAction`, también sin uso). `currency_id` y `auto_return` (sólo con `https`) están en la preferencia que sí se usa.
- [x] La creación de la preferencia de MP vive en `src/services/payment.service.ts`.
- [x] `/checkout/success` ya no promete email: lee la orden por `external_reference` y muestra pagado, confirmando, pendiente o cancelado.
- [x] Snapshot de dirección en `Order.shippingAddress` (migración `20261124120000_order_shipping_address`, con backfill). El admin la ve en la columna "Envío" de órdenes.
- [x] Devolución del dinero al cancelar una orden `PAID`: se decidió que sea **manual** desde el panel de MP. En el admin, "Cancelar" sobre una orden pagada abre un diálogo que avisa que no se devuelve el dinero y muestra el pago y el monto a devolver. Si el webhook `refunded` llega con la orden ya `CANCELLED`, no hace nada (`transitionStatus` PAID → CANCELLED no aplica).
- [ ] Investigar por qué MP sandbox no envió el webhook del pago `190394369003` (el `notification_url` era correcto y el túnel estaba activo). El historial de notificaciones del panel de Developers no muestra ningún envío (24/11/2026). Próximo paso: configurar la URL y el evento "Pagos" en el panel y usar "Simular notificación".
- [x] Quitados los `console.log` de `PaymentForm.tsx` y `AddressDialog.tsx`.

#### 4.9.5 P1 — Caché, consistencia de datos y calidad
- [ ] Las mutaciones admin sólo revalidan `/dashboard/*`; el catálogo (`use cache` con `cacheLife("hours")`) queda desactualizado. Usar `cacheTag` en servicios de lectura + `updateTag`/`revalidateTag` en las acciones.
- [ ] Webhook Clerk: `user.updated` sobrescribe `role` con `public_metadata.role || USER`, degradando admins asignados sólo en DB. Definir una única fuente de verdad del rol (recomendado: `public_metadata` en Clerk) y documentarla.
- [ ] `updateCategory`: impedir ciclos (asignar como padre a sí misma o a un descendiente).
- [ ] Escapar `<` en el JSON-LD de `ProductJsonLd` y agregar `biome-ignore` justificado.
- [ ] `pnpm lint` falla: excluir `.agents/` en `biome.json` y corregir `src/components/ui/select.tsx`.
- [ ] Respetar el flujo de capas: `dashboard/usuarios/page.tsx` llama a `userRepository` directo; `proxy.ts` también importa el repositorio.
- [ ] Reducir over-fetching: `productRepository.findAll/findBySlug` incluye `reviews.user` completo (email, `clerkId`); usar `select` mínimo.
- [ ] Unificar `NEXT_PUBLIC_BASE_URL` (sitemap/JSON-LD) y `NEXT_PUBLIC_APP_URL`; documentar en `.env.example`.
- [ ] `images.remotePatterns` sólo admite `placehold.co`: definir proveedor de imágenes (p. ej. UploadThing/Cloudinary) para que la carga de productos funcione con URLs reales.
- [ ] Reemplazar `confirm()` nativo en `CategoryTable` por un `Dialog` accesible.
- [x] Eliminar `package-lock.json` (el proyecto usa sólo `pnpm`).

#### 4.9.6 P2 — Documentación desactualizada
- [ ] `docs/architecture.md`: secciones 5, 10 y 11 describen el carrito y el admin como pendientes; actualizar al estado real.
- [ ] `docs/checkout-flow.md`: dice que se usa el componente `Wallet`, pero hoy se redirige a `init_point`; documentar idempotencia y validaciones tras 4.9.2.
- [ ] `docs/database.md`: actualizar sección 9 y el historial tras cambios de 4.9.3/4.9.4.
- [ ] `README.md`: reemplazar el checklist inicial del MVP por descripción real, setup y variables de entorno.
- [ ] Consolidar `last_changes/` y `docs/slice-*.md` en una sola ubicación (`docs/cambios/`).

## Fase 5 - Diferenciación
- [ ] PC Builder.
- [ ] Reviews completas y moderación (hoy sólo se muestran; no hay creación, validación de compra previa ni unicidad usuario/producto).
- [ ] Email transaccional de confirmación de pedido.
- [ ] Detalle de orden en admin (items, dirección, `paymentId`) y búsqueda/filtros en tablas admin.

## Backlog técnico
- [ ] Configurar Vitest para servicios (empezar por `order.service`: transiciones, `confirmPayment` idempotente, cálculo de total).
- [ ] Configurar Playwright para happy paths clave (agregar al carrito → checkout → webhook simulado).
- [ ] CI básica (GitHub Actions) para `pnpm lint` y `pnpm build`.
- [ ] Rate limiting en webhooks y acciones de carrito.
- [ ] Evitar la consulta a DB en cada request de `/dashboard` en `proxy.ts` usando el rol en session claims de Clerk.

## Criterio de priorización actual
Fase 4 completada funcionalmente, pero la auditoría detectó fallas de seguridad e integridad. **Antes de iniciar la Fase 5 (PC Builder) se debe cerrar la Fase 4.9**, en orden: 4.9.1 → 4.9.2 → 4.9.3 → 4.9.4, y luego 4.9.5/4.9.6. La CI con `pnpm lint` y `pnpm build` conviene sumarla junto a 4.9.5.

_Última actualización: 24 de noviembre de 2026_
