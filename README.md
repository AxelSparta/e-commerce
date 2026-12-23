# AXL Forge

E-commerce de hardware hecho con Next.js 16 App Router: catálogo con filtros, carrito persistido, checkout con Mercado Pago (sandbox) y un panel de administración con control de acceso por rol.

## Funcionalidades
- **Catálogo:** listado con búsqueda, filtro por categoría y rango de precio. Detalle por slug con galería, variantes, reseñas, metadatos SEO y JSON-LD. Sitemap y `robots.txt` dinámicos.
- **Cuenta:** login y registro con Clerk, perfil y direcciones de envío.
- **Carrito:** persistido en la base para usuarios autenticados, con drawer y validación de stock en el servidor.
- **Checkout:** elección de dirección, pago en Mercado Pago (Checkout Pro) y confirmación por webhook firmado e idempotente, que descuenta el stock. Historial en "Mis pedidos".
- **Admin (`/dashboard`, sólo `ADMIN`):** métricas, CRUD de productos (imágenes y variantes), categorías jerárquicas, gestión de órdenes y listado de usuarios.

## Stack
Next.js 16 (RSC, React Compiler, Cache Components) · TypeScript · Tailwind CSS 4 + shadcn/ui · Clerk · Prisma 7 + Neon PostgreSQL · Mercado Pago · React Hook Form + Zod · Biome · pnpm

## Requisitos
- Node 20 LTS o superior y `pnpm`.
- Una base PostgreSQL 15 o superior, por ejemplo [Neon](https://neon.tech). La migración de `CartItem` usa `NULLS NOT DISTINCT`.
- Una aplicación en [Clerk](https://clerk.com).
- Credenciales de prueba de [Mercado Pago Developers](https://www.mercadopago.com.ar/developers).
- Para recibir webhooks en local, un túnel `https` como ngrok.

## Puesta en marcha
```bash
pnpm install
cp .env.example .env               # completar las variables (ver abajo)
pnpm prisma migrate deploy         # aplicar migraciones
pnpm prisma generate               # generar el cliente en src/generated/prisma
pnpm tsx src/prisma/seed.ts        # opcional: categorías y productos de ejemplo
pnpm dev                           # http://localhost:3000
```

Para tener acceso al admin, registrate en la app y cambiá tu `role` a `ADMIN` en la tabla `User`. El rol vive sólo en la base: Clerk no lo modifica.

### Webhooks
| Proveedor | Endpoint | Configuración |
| --- | --- | --- |
| Clerk | `/api/webhooks/clerk` | Eventos `user.created`, `user.updated` y `user.deleted`. El secreto va en `CLERK_WEBHOOK_SECRET`. |
| Mercado Pago | `/api/webhooks/mercadopago` | La URL se manda en cada preferencia (`notification_url`). El secreto de firma va en `MERCADOPAGO_WEBHOOK_SECRET`. |

En local, `NEXT_PUBLIC_APP_URL` tiene que ser la URL `https` del túnel para que los proveedores lleguen al webhook.

## Variables de entorno
Todas están documentadas en `.env.example`.

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Conexión a PostgreSQL (Neon). |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk. |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`, `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | Rutas de Clerk. |
| `CLERK_WEBHOOK_SECRET` | Firma del webhook de Clerk. |
| `MERCADOPAGO_ACCESS_TOKEN` | SDK de Mercado Pago (server). El build falla si falta. |
| `MERCADOPAGO_WEBHOOK_SECRET` | Firma del webhook de Mercado Pago. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email de confirmación de pedido. Opcionales: sin ellas no se manda. |
| `CLOUDINARY_CLOUD_NAME` | Cuenta de Cloudinary. También define qué imágenes acepta `next/image`: reiniciar o recompilar si cambia. |
| `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Firma de las subidas de imágenes (server). |
| `NEXT_PUBLIC_APP_URL` | URL pública sin barra final: `back_urls`, webhook, sitemap, robots y JSON-LD. |

## Scripts
| Comando | Descripción |
| --- | --- |
| `pnpm dev` / `pnpm dev:turbo` | Servidor de desarrollo (webpack / turbopack). |
| `pnpm build` / `pnpm start` | Build y servidor de producción. |
| `pnpm lint` | `biome check`. |
| `pnpm format` | `biome format --write`. |

Todavía no hay tests automatizados. Cada entrega documenta su QA manual.

## Estructura
```text
src/
  app/            Rutas: tienda, /profile, /checkout, (dashboard)/dashboard, /api/webhooks
  actions/        Server Actions
  services/       Reglas de negocio
  repositories/   Acceso a Prisma
  components/     UI compartida (shadcn en components/ui)
  lib/            prisma, mercadopago, auth, errores, caché, validaciones
  prisma/         schema.prisma, migraciones y seed
  proxy.ts        Middleware de Clerk + RBAC
```

Flujo: `UI → Server Action → Service → Repository → Prisma`. Las lecturas van de los Server Components a los servicios.

## Documentación
- `AGENTS.md`: convenciones y reglas para trabajar en el código.
- `docs/architecture.md`: arquitectura, capas, caché y deuda técnica.
- `docs/checkout-flow.md`: flujo de compra y webhook de Mercado Pago.
- `docs/database.md`, `docs/ER-database.md`, `docs/database.dbml`: modelo de datos.
- `docs/roadmap.md`: estado y próximas tareas.
- `docs/historial/`: registros de fases y slices cerrados.
