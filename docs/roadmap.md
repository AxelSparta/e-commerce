# AXL Forge - Roadmap Estratégico

Este documento resume el estado real del proyecto y los siguientes slices recomendados para avanzar el MVP sin abrir demasiados frentes en paralelo.

## Estado del proyecto al 09 de abril de 2026

| Módulo | Estado | Notas |
| --- | --- | --- |
| Infraestructura | Completado | Next.js 16, Prisma + Neon, Tailwind 4, Biome. |
| Autenticación | Completado | Clerk, webhook y RBAC en middleware. |
| Perfil de usuario | Completado | Perfil básico y CRUD de direcciones funcional. |
| Catálogo base | Parcialmente completado | Listado, búsqueda, filtros y detalle por slug ya existen. |
| Carrito | En progreso | Persistencia autenticada y alta de ítems listas; falta experiencia completa. |
| Checkout y pagos | Pendiente | Sin flujo transaccional ni Stripe. |
| Dashboard admin | Pendiente | Ruta protegida, pero sin CRUD real. |
| PC Builder | Pendiente | No iniciado. |

## Objetivos de ingeniería
1. Mantener el flujo `Action -> Service -> Repository -> Prisma`.
2. Priorizar Server Components para lecturas y acciones server-side para mutaciones.
3. Sostener RBAC estricto en servidor.
4. Entregar slices verticales pequeñas que acerquen el MVP a una compra real.

## Fase 1 - Cerrar el core comercial

### Ya resuelto
- Auth con Clerk y sincronización de usuarios.
- Gestión de perfil y direcciones.
- Página de catálogo con búsqueda y filtros.
- Página de detalle de producto por `slug`.

### Siguiente slice recomendado
- [ ] **Cart V1 autenticado**
- [ ] Obtener el carrito del usuario y renderizarlo en un drawer accesible desde el navbar.
- [ ] Implementar acciones para incrementar cantidad, decrementar cantidad y eliminar ítems.
- [ ] Mostrar contador real de ítems en navegación.
- [ ] Conectar los botones "Añadir" y "Añadir al carrito" existentes a la acción real y feedback con toast.

### Después de eso
- [ ] **Guest cart básico**
- [ ] Persistencia local para invitados.
- [ ] Estrategia de fusión post-login.

## Fase 2 - Checkout y órdenes
- [ ] Selección de dirección usando las direcciones del perfil.
- [ ] Resumen de orden con subtotales.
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
