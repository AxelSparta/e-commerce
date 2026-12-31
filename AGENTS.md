# AXL Forge - Manual del Agente

Este archivo es la fuente de verdad para cualquier persona, humana o agente, que trabaje en el código. Síguelo antes de introducir nuevas convenciones.

## Stack y comandos
- Next.js 16 App Router + React Server Components + React Compiler (`next.config.ts`).
- Runtime: Node 22.12+ con `pnpm` como único gestor.
- Estilos: Tailwind CSS 4 + shadcn/ui + tokens OKLCH en `src/app/globals.css`.
- Auth: Clerk con `auth()` server-side, middleware en `src/proxy.ts`, webhook en `/api/webhooks/clerk`.
- DB: Prisma 7.4 sobre Neon PostgreSQL, cliente en `src/generated/prisma`, expuesto desde `src/lib/prisma.ts` vía `PrismaNeon`.
- Pagos: Mercado Pago Checkout Pro con el SDK `mercadopago` (server-side), en sandbox. El cliente redirige a `init_point`.
- Imágenes: Cloudinary con subida directa firmada (`src/services/image.service.ts`), sin SDK. Variables `CLOUDINARY_*`.
- Lint/Format: Biome 2.2 (2 espacios, comillas dobles).

### Comandos
```bash
pnpm install          # instalar dependencias
pnpm dev              # dev server (webpack)
pnpm dev:turbo        # dev server (turbopack)
pnpm build            # build producción
pnpm lint             # biome check
pnpm typecheck        # tsc
pnpm test             # vitest
pnpm seed:catalog     # catálogo de demostración (Neon + Cloudinary)
pnpm format           # biome format --write
pnpm prisma generate  # tras editar schema
pnpm prisma migrate dev --name <msg>  # nueva migración
pnpm tsx src/prisma/seed.ts  # seed viejo: BORRA órdenes, carritos y productos
```

## Arquitectura y flujo de datos
```
src/
  app/            Rutas: (dashboard), /products, /profile, /checkout, /sign-in, /sign-up, /api
  actions/        Server Actions (cart, order, user, admin.*)
  services/       Reglas de negocio (address, cart, category, order, payment, product, user)
  repositories/   Acceso a Prisma exclusivamente (6 repos)
  components/     UI compartida: ui/, profile/, products/, icons/
  lib/            Singletons (prisma.ts) y utilidades
  prisma/         schema.prisma, migrations/, seed.ts
  proxy.ts        Middleware Clerk + RBAC
  generated/      Prisma Client (no editar)
  hooks/          use-cart.tsx
```

**Flujo obligatorio:**
- Mutaciones: UI → Server Action → Service → Repository → Prisma → `revalidatePath`
- Lecturas (páginas server): Server Component → Service → Repository → Prisma
- **Nunca** llamar Prisma directamente desde componentes o acciones.
- **Nunca** instanciar `PrismaClient` fuera de `src/lib/prisma.ts`.
- Importar Prisma desde `@/lib/prisma`, nunca desde `.prisma/client`.

## Auth y RBAC
- `auth()` de `@clerk/nextjs/server` para identidad server-side.
- `src/proxy.ts` protege `/dashboard` → requiere rol `ADMIN`.
- Roles: `USER` (default), `ADMIN` (enum en Prisma). **La única fuente de verdad del rol es la tabla `User`**: un admin se asigna en la DB. Clerk `public_metadata.role` no se usa.
- Webhook `/api/webhooks/clerk` sincroniza email y nombre con la tabla `User` (nunca el rol).
- Server Actions admin: `requireAdmin()` de `src/lib/auth.ts` (el proxy deja pasar los POST de Server Actions).
- Errores de negocio con mensaje para el usuario: `BusinessError` (`src/lib/errors.ts`); `toActionError` los expone tal cual.
- Variables Clerk en `.env`: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, URLs de redirección.

## Base de datos
- Schema: `src/prisma/schema.prisma`
- Modelos: `User`, `Category` (jerárquico), `Product`, `ProductImage`, `ProductVariant`, `Cart`, `CartItem`, `Order`, `OrderItem`, `Address`, `Review`, `Favorite`
- Enums: `Role` (USER/ADMIN), `OrderStatus` (PENDING/PAID/SHIPPED/CANCELLED)
- Migraciones: `src/prisma/migrations/`

## UI y estilo
- Extender Tailwind sólo vía `@theme` en `globals.css`.
- Usar `cn` para clases condicionales.
- Fuentes: Inter + JetBrains Mono vía `next/font`.
- Iconos: `lucide-react`.
- Feedback UI: `sonner`.
- Textos visibles en español.

## Convenciones de código
- `"use client"` sólo cuando se necesiten hooks, estado o APIs del navegador.
- Formularios: React Hook Form + Zod.
- Imports: nativos → terceros → `@/` → relativos. Usar `import type` cuando aplique.
- Naming: archivos/carpetas en kebab-case, componentes PascalCase, acciones camelCase.
- Server actions deben devolver `{ success, data?, error? }` con `try/catch`.
- Lanzar `Error` con mensajes claros desde servicios.
- `console.info` para eventos, `console.error` para fallos. Nunca loguear secretos.

## Caché y rendimiento
- Priorizar Server Components para lecturas.
- `revalidatePath` tras mutaciones.
- Lecturas con `use cache` llevan `cacheTag` (`src/lib/cache-tags.ts`). Al mutar: `updateTag` en Server Actions, `revalidateTag(tag, { expire: 0 })` en Route Handlers (webhooks).
- URL pública del sitio: `SITE_URL` de `src/lib/site-url.ts` (variable `NEXT_PUBLIC_APP_URL`).
- `cache: "no-store"` cuando no deba cachearse.
- Evitar patrones incompatibles con React Compiler.
- Next.js 16 Cache Components y PPR activados.

## Testing
- Unit tests con Vitest en `tests/` (`pnpm test`). CI en `.github/workflows/ci.yml`. Si agregás E2E → Playwright.
- Documentar pasos de QA manual en cada entrega.

## Desarrollo
- Revisar `docs/roadmap.md` antes de elegir tarea (fase actual: optimización y auditoría).
- Trabajar en slices verticales pequeñas.
- Actualizar este archivo y `docs/` al cambiar arquitectura o modelo de datos.
- Commits: `feat: ...`, `fix: ...`, `docs: ...`.
- Pre-deploy: validar `pnpm lint` y `pnpm build`.
- Nunca subir `.env`. Documentar nuevas variables en `.env.example`.

## Docs de referencia
- `docs/roadmap.md` - estado y próximas tareas
- `docs/architecture.md` - arquitectura detallada
- `docs/database.md`, `docs/ER-database.md` - modelo de datos
- `docs/checkout-flow.md` - flujo de pago
- `docs/historial/` - registros de fases y slices cerrados (versionados, no se editan)
- `docs/cambios/` - registros locales de cada sesión (en `.gitignore`)

_Última actualización: 22 de diciembre de 2026_
