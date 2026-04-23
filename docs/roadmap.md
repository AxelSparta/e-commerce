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
| Checkout y pagos | Pendiente | Sin flujo transaccional ni Stripe. |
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

## Fase 2 - Checkout y órdenes
- [ ] Selección de dirección usando las direcciones del perfil.
- [ ] Resumen de orden con subtotales (con soporte para Decimals ya normalizados).
- [ ] Integración con Stripe en modo test.
- [ ] Creación de `Order` y `OrderItem` al confirmar pago.
- [ ] Pantalla "Mis pedidos" en perfil.

## Fase 3 - Operaciones admin
- [ ] Dashboard con métricas básicas.
- [ ] CRUD de productos.
- [ ] Gestión de órdenes y transición de estados.

## Fase 4 - Diferenciación
- [ ] PC Builder.
- [ ] SEO técnico y optimización adicional.
- [ ] Reviews completas y moderación.

## Backlog técnico
- [ ] Configurar Vitest para servicios.
- [ ] Configurar Playwright para happy paths clave.
- [ ] CI básica para `pnpm lint` y `pnpm build`.
- [ ] Normalizar textos pendientes en español y revisar accesibilidad del navbar/cart.

## Criterio de priorización actual
El cuello de botella del MVP ya no está en catálogo o perfil. El siguiente paso con mejor relación impacto/esfuerzo es completar el carrito autenticado end-to-end, porque desbloquea checkout, hace útil la navegación existente y aprovecha el modelo de datos que ya está listo.

_Última actualización: 09 de abril de 2026_
