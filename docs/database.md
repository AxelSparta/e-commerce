# Database Guide

## 1. Stack y conexión
- Motor: PostgreSQL sobre Neon.
- ORM: Prisma.
- Cliente generado: `src/generated/prisma`.
- Acceso centralizado: `src/lib/prisma.ts` usando `PrismaNeon` y `DATABASE_URL`.
- Regla: toda lectura o escritura debe pasar por repositorios.

## 2. Artefactos de documentación
- `docs/database.dbml`: representación DBML del modelo actual.
- `docs/ER-database.md`: resumen entidad-relación en formato legible.

Estos archivos deben mantenerse sincronizados con `src/prisma/schema.prisma`.

## 3. Modelo actual
### `User`
- Identidad de aplicación sincronizada con Clerk.
- `clerkId` es único y actúa como enlace con el proveedor de auth.
- Relaciones:
  - 1:1 con `Cart`
  - 1:N con `Order`
  - 1:N con `Address`
  - 1:N con `Review`

### `Category`
- Soporta jerarquía por autorrelación con `parentId`.
- Relación 1:N con `Product`.

### `Product`
- Núcleo del catálogo.
- Campos clave: `slug`, `price`, `compareAtPrice`, `stock`, `isActive`.
- `price` es siempre lo que se cobra. `compareAtPrice` (opcional) es el precio anterior de una oferta: tiene que ser mayor que `price`, y la tienda lo muestra tachado con el porcentaje. `NULL` = sin oferta.
- Relaciones:
  - N:1 con `Category`
  - 1:N con `ProductImage`
  - 1:N con `ProductVariant`
  - 1:N con `Review`
  - 1:N con `CartItem`
  - 1:N con `OrderItem`

### `ProductImage`
- Varias imágenes por producto.
- `isMain` y `position` definen orden y visual principal.
- Hay exactamente una con `isMain: true`: `productService` lo garantiza al crear y editar. Si ninguna viene marcada, toma la primera. La miniatura del admin sólo lee la principal.
- Al editar un producto, `productRepository.update` borra y recrea todas sus imágenes.

### `ProductVariant`
- Variantes opcionales por producto con stock y precio propio. `price` es opcional: `NULL` significa que la variante usa el precio del producto. En el formulario del admin, dejar el precio vacío guarda `NULL` (no `0`); si se carga, tiene que ser positivo.
- Si una línea de carrito/orden tiene variante, el stock que cuenta es el de la variante; si no, el `Product.stock`.
- Puede ser referenciada por `CartItem` y `OrderItem`, con `onDelete: SetNull`.
- Al editar un producto, `productRepository.update` sincroniza las variantes por `id` en una transacción:
  - las que vienen con `id` se actualizan y conservan sus referencias;
  - las que vienen sin `id` se crean;
  - las que ya no vienen se borran. Antes se eliminan las líneas de carrito que las usan (si no, `SetNull` las convertiría en "producto sin variante" y podría chocar con el único de `CartItem`). Los `OrderItem` quedan con `variantId = NULL`.
  - Un `id` de otro producto aborta toda la edición.

### `Cart`
- Un carrito por usuario autenticado.
- `userId` es único.

### `CartItem`
- Une carrito, producto y variante opcional.
- Constraint único `(cartId, productId, variantId)` creado con `NULLS NOT DISTINCT` (PostgreSQL 15+): también evita duplicados de items sin variante. Prisma no expresa esa cláusula, por eso vive en la migración `20261122120000_cart_item_unique`.

### `Order`
- Guarda estado, total y referencia de pago.
- `userId` es opcional para permitir retención histórica si cambia la relación.
- `shippingAddress` (JSONB) es una copia de la dirección al momento de la compra, con la forma `ShippingAddress` de `src/lib/shipping-address.ts`. `addressId` se conserva como referencia, pero pasa a `NULL` si el usuario borra la `Address`; la copia no cambia. La migración `20261124120000_order_shipping_address` la completó para las órdenes existentes.
- Cada usuario tiene como máximo una orden `PENDING` sin pago: `orderRepository.upsertPendingForUser` la reutiliza en cada checkout (reemplaza dirección, total e items) en vez de crear otra.

### `OrderItem`
- Snapshot transaccional del contenido comprado.

### `Address`
- Direcciones de usuario, usadas en el perfil y en el checkout. La orden guarda una copia en `Order.shippingAddress`.

### `Review`
- Opiniones de usuario por producto con `rating` entero.
- Las consultas públicas traen del autor sólo `name`, nunca su email ni su `clerkId`.
- Todavía no hay creación desde la UI ni unicidad usuario/producto (Fase 5).

## 4. Enums
- `Role`: `USER`, `ADMIN`
- `OrderStatus`: `PENDING`, `PAID`, `SHIPPED`, `CANCELLED`

## 5. Índices y constraints visibles
- `User.clerkId` único.
- `Product.slug` único.
- `Cart.userId` único.
- `CartItem (cartId, productId, variantId)` único, `NULLS NOT DISTINCT`.
- Índices definidos para relaciones frecuentes como `Category.parentId`, `Product.categoryId`, `Order.userId`, `Review.productId` y tablas intermedias.

## 6. Flujo operativo con Prisma
1. Editar `src/prisma/schema.prisma`.
2. Ejecutar `pnpm prisma migrate dev --name <descripcion>`.
3. Ejecutar `pnpm prisma generate`.
4. Sincronizar `docs/database.dbml`, `docs/ER-database.md` y este archivo.

## 7. Seed actual
- Catálogo de demostración: `pnpm seed:catalog`. Crea sólo lo que falta y no borra nada. Precios de referencia.
- Script viejo: `pnpm tsx src/prisma/seed.ts`. **Borra órdenes, carritos y productos.**
- Crea datos base de catálogo y categorías.
- Debe ejecutarse con cuidado porque puede limpiar datos dependientes.

## 8. Reglas de acceso
- Los repositorios devuelven datos de Prisma sin meter reglas de negocio.
- Los servicios validan ownership y permisos antes de mutar.
- Las acciones capturan errores, registran contexto y revalidan rutas cuando corresponde.

## 9. Stock
- Se valida (sin reservar) al agregar al carrito, al subir cantidades y al crear la orden.
- Se descuenta en `orderRepository.transitionStatus` dentro de la misma transacción que pasa la orden de `PENDING` a `PAID`.
- Se devuelve al cancelar una orden `PAID` (cancelación desde el admin o devolución/contracargo en Mercado Pago).
- Si entre el checkout y el pago otra compra consumió el stock, la orden igual pasa a `PAID` (el pago ya se cobró), el stock queda negativo y se registra un `console.error` de sobreventa para revisión manual.

## 10. Estado frente al roadmap
- El modelo soporta catálogo, carrito autenticado, checkout con Mercado Pago, órdenes con snapshot de dirección, direcciones, reseñas y RBAC. Todas esas capas están implementadas, incluido el admin.
- Cambios de esquema previstos:
  - Ninguno por ahora.
- `User.role` es la única fuente de verdad del rol. El webhook de Clerk no lo modifica.

### Migraciones
| Migración | Cambio |
| --- | --- |
| `20260215222718_init` | Modelo base. |
| `20260424010058_add_address_to_order` | `Order.addressId`. |
| `20260429001054_update_address_schema` | `Address`: se quita `country` y se agregan `number`, `apartment` y `additionalInfo`. |
| `20261122120000_cart_item_unique` | Único `(cartId, productId, variantId)` con `NULLS NOT DISTINCT` en `CartItem`; fusiona los duplicados existentes. |
| `20261124120000_order_shipping_address` | `Order.shippingAddress` (JSONB), con backfill. |
| `20261222120000_product_compare_at_price` | `Product.compareAtPrice`, opcional. |
| `20261222180000_favorites_reviews_builder` | Tabla `Favorite`; `Product.socket` y `memoryType`; `Order.refundedAmount` y `reviewNote`; `OrderItem.productName` y `variantName` (con backfill); `Review.isHidden` y único `(userId, productId)`. |

## 11. Historial
- Marzo 2026: modelo base del MVP con usuarios, catálogo, carrito, órdenes, direcciones y reviews.
- 09 de abril de 2026: documentación alineada con el estado real del esquema y del dominio de carrito.
- 22 de noviembre de 2026: constraint único en `CartItem` y reglas de stock (Fase 4.9.3).
- 24 de noviembre de 2026: `Order.shippingAddress` y reutilización de la orden `PENDING` (Fase 4.9.4).
- 24 de noviembre de 2026: el rol queda sólo en `User.role` y las reseñas dejan de exponer email y `clerkId` del autor (Fase 4.9.5).
- 28 de noviembre de 2026: una imagen principal garantizada por producto (Fase 4.9.6).
- 28 de noviembre de 2026: las variantes se sincronizan por `id` al editar un producto, en vez de recrearse.
- 21 de diciembre de 2026: el precio vacío de una variante se guarda como `NULL` en vez de `0`.
- 22 de diciembre de 2026: `Product.compareAtPrice` para mostrar ofertas.
