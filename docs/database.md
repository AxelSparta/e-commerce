# Database Guide

## 1. Stack y conexiones
- **Motor:** PostgreSQL (Neon serverless).
- **ORM:** Prisma, cliente generado en `src/generated/prisma` y envuelto en `src/lib/prisma.ts` usando `PrismaNeon` + `DATABASE_URL`.
- **Acceso:** Siempre vía repositorios (`src/repositories/**`). No instancies `PrismaClient` fuera de `lib/prisma.ts`.

## 2. Artefactos en /docs
- `database.dbml`: modelo fuente para diagramas (usable en dbdiagram.io).
- `ER-database.md`: descripción entidad-relación. Mantén ambos sincronizados tras cambios de esquema.

## 3. Tablas principales
| Entidad | Notas |
| --- | --- |
| `User` | Fuente de verdad de roles (`Role` enum). Enlaza 1:1 con `Cart` y 1:N con `Order`, `Review`, `Address`. |
| `Category` | Jerarquía auto-referenciada (`parentId`). Cada categoría agrupa múltiples productos. |
| `Product` | Datos del catálogo; relaciones hacia `ProductImage`, `ProductVariant`, `CartItem`, `OrderItem`, `Review`. |
| `ProductImage` | Varias imágenes por producto, `isMain` y `position` definen orden. |
| `ProductVariant` | Opcional; asociada a cart/order items para pricing diferenciado. |
| `Cart` + `CartItem` | Persisten carritos autenticados. `cart.items` incluye producto + variante + cantidad. |
| `Order` + `OrderItem` | Historial de compras con enum `OrderStatus`. |
| `Address` | Direcciones de usuario; se validan ownerships en `AddressService`. |
| `Review` | Opiniones con rating entero. |

Consultas habituales están encapsuladas en los repositorios (`productRepository.findAllWithImages`, `categoryRepository.findAll`, etc.).

## 4. Enums
- `Role`: `USER`, `ADMIN`.
- `OrderStatus`: `PENDING`, `PAID`, `SHIPPED`, `CANCELLED`.
Cuando se mapean a UI, usa helpers o `Role` importado desde `@/generated/prisma/client` para mantener consistencia.

## 5. Migrations & client
1. **Editar esquema:** `src/prisma/schema.prisma`.
2. **Crear migración local:** `pnpm prisma migrate dev --name <descripcion>`.
3. **Regenerar cliente:** `pnpm prisma generate` (obligatorio si cambian tipos).
4. **Aplicar en deploy:** `pnpm prisma migrate deploy` usando la misma `DATABASE_URL`.

## 6. Seed data
- Script: `pnpm tsx src/prisma/seed.ts`.
- Flujo: limpia tablas dependientes, upsert de categorías base, crea 20 productos con imágenes placeholder.
- NO ejecutar en entornos compartidos sin confirmar; borra carritos, órdenes y productos.

## 7. Buenas prácticas de acceso
- Repositorios deben retornar estructuras Prisma sin mutar; el formateo/resolución ocurre en servicios o componentes.
- Services verifican ownership (`addressService`, `cartService`) y tiran `Error("Unauthorized")` cuando corresponda.
- Evita consultas N+1: usa includes (`findMany({ include: { images: true }})`).
- En mutaciones, envuelve en try/catch en la acción y registra el error (`console.error`).

## 8. Índices y constraints
- Prisma aplica `@unique` (ej. `User.clerkId`, `Product.slug`, `Cart.userId`).
- Se definen `@@index` en campos de búsqueda (`Product.categoryId`, `Order.userId`). Si agregas nuevos filtros frecuentes, agrega índices explícitos.

## 9. Migraciones futuras
Cuando introduzcas nuevas entidades:
1. Actualiza `schema.prisma`.
2. Genera migración y cliente.
3. Sincroniza `docs/database.dbml` y `docs/ER-database.md`.
4. Documenta los cambios brevemente en este archivo (sección "Historial") si afecta contratos.

## 10. Historial de cambios
- **Mar 2026:** Base inicial con usuarios, catálogo, carritos, órdenes, direcciones y reseñas.

Documenta aquí cualquier alteración futura (tablas, enums, columnas) para dar visibilidad a colaboradores/agents.
