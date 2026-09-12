# AXL Forge - Roadmap Estratégico

Este documento resume el estado real del proyecto y los siguientes slices recomendados para avanzar el MVP sin abrir demasiados frentes en paralelo.

## Estado del proyecto al 14 de julio de 2026

| Módulo | Estado | Notas |
| --- | --- | --- |
| Infraestructura | Completado | Next.js 16, Prisma + Neon, Tailwind 4, Biome. |
| Autenticación | Completado | Clerk, webhook y RBAC en middleware. |
| Perfil de usuario | Completado | Perfil básico y CRUD de direcciones funcional. |
| Catálogo base | Completado | Listado, búsqueda (Enter-only), filtros y detalle por slug funcional. |
| Carrito | Completado | Carrito V1 autenticado con persistencia en DB, contador en tiempo real y UI fluida. |
| Checkout y pagos | Completado | Flujo end-to-end con Mercado Pago y gestión de órdenes. |
| Dashboard admin | Pendiente | Ruta protegida, pero sin CRUD real. |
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

## Fase 4 - Operaciones admin (Pendiente)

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

## Fase 5 - Diferenciación
- [ ] PC Builder.
- [ ] Reviews completas y moderación.

## Backlog técnico
- [ ] Configurar Vitest para servicios.
- [ ] Configurar Playwright para happy paths clave.
- [ ] CI básica para `pnpm lint` y `pnpm build`.

## Criterio de priorización actual
Fase 4 completada (Dashboard admin con CRUD de productos, órdenes, categorías y listado de usuarios). El foco ahora está en la **Fase 5 - Diferenciación** comenzando por el **PC Builder**.

_Última actualización: 21 de julio de 2026_
