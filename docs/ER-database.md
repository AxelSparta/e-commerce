# Relaciones simplificadas

User ──── 1:1 ──── Cart
User ──── 1:N ──── Orders
User ──── 1:N ──── Reviews
User ──── 1:N ──── Addresses

Category ──── 1:N ──── Category (self)
Category ──── 1:N ──── Products

Product ──── 1:N ──── ProductImages
Product ──── 1:N ──── ProductVariants
Product ──── 1:N ──── Reviews
Product ──── 1:N ──── CartItems
Product ──── 1:N ──── OrderItems

Cart ──── 1:N ──── CartItems
Order ──── 1:N ──── OrderItems

# Modelo de base de datos

## Entidades

### 🧑 User

- id (PK)
- clerkId (unique)
- email
- name
- role
- createdAt
- updatedAt

**Relaciones:**

- 1 → 1 Cart
- 1 → N Orders
- 1 → N Reviews
- 1 → N Addresses

### 🗂️ Category

- id (PK)
- name
- slug (unique)
- parentId (FK → Category.id)
- createdAt

**Relaciones:**

- 1 → N Subcategories (self-relation)
- 1 → N Products

### 🛍️ Product

- id (PK)
- name
- slug (unique)
- description
- price
- stock
- isActive
- categoryId (FK)
- createdAt
- updatedAt

**Relaciones:**

- N → 1 Category
- 1 → N ProductImages
- 1 → N ProductVariants
- 1 → N Reviews
- 1 → N CartItems
- 1 → N OrderItems

### 🖼️ ProductImage

- id (PK)
- productId (FK)
- imageUrl
- altText
- isMain
- position
- createdAt

**Relación:**

- N → 1 Product

### 🎨 ProductVariant

- id (PK)
- productId (FK)
- name
- price
- stock

**Relación:**

- N → 1 Product
- 1 → N CartItems
- 1 → N OrderItems

### 🛒 Cart

- id (PK)
- userId (unique FK)
- createdAt

**Relación:**

- 1 → N CartItems
- 1 → 1 User

### 🛒 CartItem

- id (PK)
- cartId (FK)
- productId (FK)
- variantId (FK)
- quantity

**Relaciones:**

- N → 1 Cart
- N → 1 Product
- N → 1 ProductVariant

### 📦 Order

- id (PK)
- userId (FK)
- status
- totalAmount
- paymentId
- createdAt

**Relaciones:**

- 1 → N OrderItems
- N → 1 User

### 📦 OrderItem

- id (PK)
- orderId (FK)
- productId (FK)
- variantId (FK)
- quantity
- unitPrice

**Relaciones:**

- N → 1 Order
- N → 1 Product
- N → 1 ProductVariant

### 🏠 Address

- id (PK)
- userId (FK)
- street
- city
- state
- postalCode
- country
- createdAt

**Relación:**

- N → 1 User

### ⭐ Review

- id (PK)
- userId (FK)
- productId (FK)
- rating
- comment
- createdAt

**Relaciones:**

- N → 1 User
- N → 1 Product