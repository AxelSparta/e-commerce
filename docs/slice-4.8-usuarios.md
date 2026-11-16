# Slice 4.8 — Gestión de Usuarios (Admin)

## Fecha
21 de julio de 2026

## Cambios realizados

### `src/repositories/user.repository.ts`

- Agregado `findAll(page, pageSize)` con paginación
- Nuevo tipo `PaginatedUsers` que incluye `_count` de órdenes, direcciones y reviews

### `src/actions/admin.users.actions.ts` (nuevo)

- `getUsersAction(page, pageSize)` — server action que retorna usuarios paginados

### `src/app/(dashboard)/dashboard/usuarios/page.tsx`

Server Component con `connection()` y `searchParams.page`. Obtiene datos de `userRepository.findAll()` y renderiza `UsersTable`.

### `src/app/(dashboard)/dashboard/usuarios/UsersTable.tsx` (nuevo)

Client Component con tabla de usuarios que muestra:
- Nombre y clerkId (truncado)
- Email con icono `Mail`
- Rol con badge (Admin / Usuario)
- Contadores: órdenes, direcciones, reviews (con iconos)
- Fecha de registro
- Paginación numérica

Sin acciones de edición por seguridad (solo lectura).

## Estado de Fase 4

Completa con 8 slices ejecutados:
- 4.1 Layout dashboard + navegación
- 4.2 Dashboard overview con métricas
- 4.3 CRUD productos — capa de datos
- 4.4 CRUD productos — server actions + UI
- 4.5 Gestión de órdenes — capa de datos
- 4.6 Gestión de órdenes — server actions + UI
- 4.7 CRUD de categorías
- 4.8 Gestión de usuarios
