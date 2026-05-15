# AXL Forge - Roadmap Estratégico

Este documento resume el estado real del proyecto y los siguientes slices recomendados para avanzar el MVP sin abrir demasiados frentes en paralelo.

## Estado del proyecto al 09 de abril de 2026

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

## Fase 3 - Optimización y Auditoría (En curso) 🚀
- [ ] **Rendimiento y Cache**:
    - [x] Activar Next.js 16 Cache Components y PPR.
    - [x] Implementar directiva `'use cache'` en servicios de lectura.
    - [ ] Optimizar carga de imágenes (LCP) y prioridad.
- [ ] **SEO Técnico**:
    - [ ] Implementar Structured Data (JSON-LD) para productos.
    - [ ] Generación dinámica de metadatos.
    - [ ] Configurar `sitemap.ts` y `robots.ts`.
- [ ] **Accesibilidad (a11y)**:
    - [ ] Corregir textos alt en categorías.
    - [ ] Añadir nombres accesibles a iconos y botones.
- [ ] **Arquitectura y Seguridad**:
    - [ ] Centralizar esquemas de Zod en `src/lib/validations`.
    - [ ] Sincronización robusta con Webhooks de Clerk.
    - [x] Estandarizar respuestas de Server Actions y serialización.

## Fase 4 - Operaciones admin
- [ ] Dashboard con métricas básicas.
- [ ] CRUD de productos.
- [ ] Gestión de órdenes y transición de estados.

## Fase 5 - Diferenciación
- [ ] PC Builder.
- [ ] Reviews completas y moderación.

## Backlog técnico
- [ ] Configurar Vitest para servicios.
- [ ] Configurar Playwright para happy paths clave.
- [ ] CI básica para `pnpm lint` y `pnpm build`.

## Criterio de priorización actual
Tras completar el flujo comercial base (Carrito -> Checkout -> Ordenes), el foco se desplaza a la **calidad y rendimiento**. Optimizar el Core Web Vitals y el SEO es crítico antes de abrir el Dashboard de administración o el PC Builder para asegurar una base sólida y escalable.

_Última actualización: 13 de mayo de 2026_
