# Slice 4.5 — Gestión de Órdenes (Admin)

## Fecha
21 de julio de 2026

## Cambios realizados

### `src/repositories/order.repository.ts`

- Agregado `findAll(filters: OrderFindAllFilters)` con paginación y filtro por status
- Nuevos tipos: `OrderFindAllFilters`, `PaginatedOrders`

### `src/services/order.service.ts`

- Agregado `getAllOrders(filters)` — lectura admin sin validación de ownership
- Agregado `updateOrderStatus(orderId, status)` con máquina de transiciones:
  - `PENDING` → `CANCELLED`
  - `PAID` → `SHIPPED` / `CANCELLED`
  - `SHIPPED` / `CANCELLED` → sin transiciones

### `src/actions/admin.orders.actions.ts` (nuevo)

- `getOrdersAction(filters)` — lista paginada
- `updateOrderStatusAction(orderId, status)` — cambia estado + revalidate

### `src/app/(dashboard)/dashboard/ordenes/page.tsx`

Server Component con filtro `status` y `page` desde `searchParams`. Serializa `Decimal` → `number` para Client Components.

### `src/app/(dashboard)/dashboard/ordenes/OrdersTable.tsx` (nuevo)

Client Component con:
- Filtros rápidos por estado (pills)
- Tabla con columnas: Pedido, Cliente, Fecha, Total, Estado, Acciones
- Botones de transición con sonner toast
- Paginación numérica

---

# Slice 4.7 — CRUD de Categorías (Admin)

## Cambios realizados

### `src/prisma/schema.prisma`

Sin cambios — el modelo `Category` ya existía con jerarquía (`parentId`/`children`).

### `src/repositories/category.repository.ts`

Migrado a clase `CategoryRepository` con métodos:
- `findAll()` — incluye `parent` por nombre
- `findById(id)` — incluye `parent` y `children`
- `findBySlug(slug)` — existente, sin cambios
- `create(data)` — crea categoría con `parentId` opcional
- `update(id, data)` — actualiza nombre, slug, parentId
- `delete(id)` — elimina categoría (falla si tiene hijos)

Nuevos tipos: `CreateCategoryInput`, `UpdateCategoryInput`

### `src/services/category.service.ts`

Agregados:
- `getCategoryById(id)` — sin cache
- `createCategory(data)` — sin cache
- `updateCategory(id, data)` — sin cache
- `deleteCategory(id)` — valida que no tenga subcategorías antes de eliminar

### `src/lib/validations/category.ts` (nuevo)

Schema Zod para categoría: `name` (requerido), `slug` (regex `^[a-z0-9-]+$`), `parentId` (nullable opcional).

### `src/actions/admin.categories.actions.ts` (nuevo)

- `getCategoriesAction()` — lista todas
- `createCategoryAction(data)` — crea + revalidate
- `updateCategoryAction(id, data)` — actualiza + revalidate
- `deleteCategoryAction(id)` — elimina + revalidate

### `src/app/(dashboard)/dashboard/categorias/page.tsx`

Server Component que obtiene categorías y renderiza `CategoryTable`.

### `src/app/(dashboard)/dashboard/categorias/CategoryTable.tsx` (nuevo)

Client Component con:
- Tabla de categorías (nombre, slug, padre, acciones)
- Diálogo de create/edit con React Hook Form + Zod
- Auto-generación de slug desde nombre
- Selector de categoría padre (excluye la propia en edición)
- Confirmación con `confirm()` nativo antes de eliminar
- Feedback con sonner toast
- Spinner durante operaciones
