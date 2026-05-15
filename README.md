# MVP

## 🔐 Autenticación

- Login / Register con Clerk
- Protección de rutas privadas

## 🗂️ Catálogo

- Listado de productos
- Filtro por categoría
- Página de detalle de producto
- Múltiples imágenes por producto

## 🛒 Carrito

- Agregar producto al carrito
- Modificar cantidad
- Eliminar producto
- Persistencia en DB (usuario autenticado)

## 💳 Checkout

- Simulación de pago (puede ser fake)
- Crear orden en DB
- Cambiar estado de orden a "paid"

## 📦 Órdenes

- Usuario puede ver su historial de compras

## 🗃️ Admin básico

- CRUD de productos
- CRUD de categorías

# Estructura del proyecto 
```bash
/src
│
├── app/
│   ├── (store)/                  # Rutas públicas
│   │   ├── page.tsx              # Home (productos destacados)
│   │   ├── products/
│   │   │   ├── page.tsx          # Listado
│   │   │   └── [slug]/page.tsx   # Detalle producto
│   │   ├── category/
│   │   │   └── [slug]/page.tsx
│   │   ├── cart/page.tsx
│   │   └── checkout/page.tsx
│   │
│   ├── (dashboard)/              # Panel admin
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── products/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   ├── categories/page.tsx
│   │   └── orders/page.tsx
│   │
│   ├── api/                      # Solo si necesitás endpoints
│   │   └── webhooks/
│   │       └── clerk/route.ts
│   │
│   └── layout.tsx
│
├── components/
│   ├── ui/                       # shadcn
│   ├── layout/
│   ├── product/
│   ├── cart/
│   └── admin/
│
├── lib/
│   ├── prisma.ts
│   ├── clerk.ts
│   ├── mercadopago.ts
│   ├── utils.ts
│   └── validations/
│
├── features/                     # Separación por dominio (MUY PRO)
│   ├── products/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   ├── types.ts
│   │   └── validations.ts
│   │
│   ├── categories/
│   ├── cart/
│   ├── orders/
│   └── users/
│
├── hooks/
│   ├── use-cart.ts
│   └── use-debounce.ts
│
├── store/
│   └── cart-store.ts             # Zustand
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
└── types/
    └── global.d.ts
```