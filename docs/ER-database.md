# Relaciones simplificadas

User 1:1 Cart
User 1:N Orders
User 1:N Reviews
User 1:N Addresses

Category 1:N Category
Category 1:N Products

Product 1:N ProductImages
Product 1:N ProductVariants
Product 1:N Reviews
Product 1:N CartItems
Product 1:N OrderItems

Cart 1:N CartItems
Order 1:N OrderItems

## Entidades

### User
- `id` (PK)
- `clerkId` (unique)
- `email`
- `name`
- `role`
- `createdAt`
- `updatedAt`

Relaciones:
- 1 -> 1 `Cart`
- 1 -> N `Order`
- 1 -> N `Review`
- 1 -> N `Address`

### Category
- `id` (PK)
- `name`
- `slug` (unique)
- `parentId` (FK -> `Category.id`)
- `createdAt`

Relaciones:
- 1 -> N subcategorías
- 1 -> N `Product`

### Product
- `id` (PK)
- `name`
- `slug` (unique)
- `description`
- `price`
- `compareAtPrice` (opcional)
- `stock`
- `isActive`
- `categoryId` (FK)
- `createdAt`
- `updatedAt`

Relaciones:
- N -> 1 `Category`
- 1 -> N `ProductImage`
- 1 -> N `ProductVariant`
- 1 -> N `Review`
- 1 -> N `CartItem`
- 1 -> N `OrderItem`

### ProductImage
- `id` (PK)
- `productId` (FK)
- `imageUrl`
- `altText`
- `isMain`
- `position`
- `createdAt`

Relación:
- N -> 1 `Product`

### ProductVariant
- `id` (PK)
- `productId` (FK)
- `name`
- `price`
- `stock`

Relaciones:
- N -> 1 `Product`
- 1 -> N `CartItem`
- 1 -> N `OrderItem`

### Cart
- `id` (PK)
- `userId` (unique FK)
- `createdAt`

Relaciones:
- 1 -> 1 `User`
- 1 -> N `CartItem`

### CartItem
- `id` (PK)
- `cartId` (FK)
- `productId` (FK)
- `variantId` (FK opcional)
- `quantity`
- Único `(cartId, productId, variantId)` con `NULLS NOT DISTINCT`

Relaciones:
- N -> 1 `Cart`
- N -> 1 `Product`
- N -> 1 `ProductVariant`

### Order
- `id` (PK)
- `userId` (FK opcional)
- `addressId` (FK opcional)
- `shippingAddress` (JSONB, copia de la dirección)
- `status`
- `totalAmount`
- `paymentId`
- `createdAt`

Relaciones:
- N -> 1 `User`
- N -> 1 `Address`
- 1 -> N `OrderItem`

### OrderItem
- `id` (PK)
- `orderId` (FK)
- `productId` (FK opcional)
- `variantId` (FK opcional)
- `quantity`
- `unitPrice`

Relaciones:
- N -> 1 `Order`
- N -> 1 `Product`
- N -> 1 `ProductVariant`

### Address
- `id` (PK)
- `userId` (FK)
- `street`
- `city`
- `state`
- `postalCode`
- `country`
- `createdAt`

Relación:
- N -> 1 `User`

### Review
- `id` (PK)
- `userId` (FK)
- `productId` (FK)
- `rating`
- `comment`
- `createdAt`

Relaciones:
- N -> 1 `User`
- N -> 1 `Product`

### Favorite
- `id` (PK)
- `userId` (FK), `productId` (FK), únicos en conjunto
- `createdAt`
