# Architecture Overview

## 1. Purpose
AXL Forge es una tienda construida sobre Next.js 16 con el App Router. Este documento resume cómo se organizan los módulos, cómo viaja la información desde la UI hasta la base de datos y qué dependencias externas condicionan las decisiones técnicas.

## 2. Stack principal
- **Framework:** Next.js 16 con React Server Components y React Compiler habilitado.
- **Lenguaje:** TypeScript estricto.
- **Estilos:** Tailwind CSS 4, shadcn/ui, `tw-animate-css` y tokens personalizados oklch definidos en `src/app/globals.css`.
- **Auth:** Clerk (middleware `src/proxy.ts` + webhook `/api/webhooks/clerk`).
- **Datos:** Prisma (cliente generado en `src/generated/prisma`) apuntando a Neon PostgreSQL.
- **Formularios:** React Hook Form + Zod + acciones de servidor.
- **Herramientas:** Biome para lint/format, tsx para scripts, Playwright/Vitest opcionales.

## 3. Capas y directorios
```
src/
  app/            # Rutas App Router, Server Components por defecto
  actions/        # Acciones "use server" (auth + DTO + revalidate)
  services/       # Reglas de negocio y orquestación
  repositories/   # Prisma aislado, sin lógica adicional
  components/     # UI compartida (Navbar, ProfileForm, shadcn)
  lib/            # Singletons (prisma.ts, utils, theme helpers)
  types/          # Tipos derivados de Prisma (ej. ProductWithImages)
  proxy.ts        # Middleware Clerk + RBAC
  prisma/         # Schema y seeds
```
Cada capa se invoca en cascada: UI → Action → Service → Repository → Prisma. Nunca se salta una capa.

## 4. Flujo de solicitud típico
1. **UI Server Component** obtiene datos llamando a un servicio (`productService.getProductsWithImages`).
2. **Client Components** solo manejan estado/transiciones; envían mutaciones vía acciones (`updateUserProfile`).
3. **Server Action** valida sesión con `auth()`, ejecuta el servicio y llama a `revalidatePath` si muta datos.
4. **Service** implementa reglas (permisos, validaciones de dominio) y delega al repositorio.
5. **Repository** usa `prisma` (singleton con `PrismaNeon`) para tocar la base.

## 5. Autenticación y RBAC
- Middleware (`src/proxy.ts`) usa Clerk y `userRepository` para negar acceso a `/dashboard` salvo ADMIN.
- Webhook `/api/webhooks/clerk` sincroniza usuarios/roles con DB (`userService.syncUser`).
- Client-side se apoya en `<SignedIn/>`, `<UserButton/>`, etc., pero las decisiones de seguridad siempre ocurren en el servidor.

## 6. Sistema de UI
- `src/app/layout.tsx` luce Navbar + ThemeProvider + Toaster; todo lo demás se renderiza dentro.
- Paleta controlada por CSS variables (`--principal`) y tokens oklch. No agregar tailwind.config, solo `@theme` blocks.
- Los componentes de perfil demuestran el patrón: formularios con React Hook Form/Zod, toasts con `sonner`, y acciones server-side.

## 7. Datos y caching
- Preferir Server Components para lecturas; declarar `export const revalidate` o `cache: "no-store"` según necesidad.
- Después de mutaciones usar `revalidatePath` en la acción.
- Fetches externos deben tiparse (definir DTOs en `src/types`).

## 8. Estado y side effects
- Estado global futuro vivirá en `src/store` (Zustand) pero actualmente está vacío.
- Mantener la lógica derivada en servicios/selectores, no en la UI.
- Animaciones y loaders ya existen (BentoGrid, etc.); seguir la línea estética existente.

## 9. Build y despliegue
- Scripts pnpm:
  - `pnpm dev` para desarrollo
  - `pnpm lint` para Biome
  - `pnpm build` ejecuta lint + typecheck y produce `.next`
  - `pnpm start` sirve el build
- Antes de PR/Deploy: `pnpm lint && pnpm build`, migraciones aplicadas (`pnpm prisma migrate deploy` en prod).
- React Compiler requiere componentes puros; evita patrones no soportados (mutar props, hooks condicionales).

## 10. Observabilidad
- Uso básico de `console.info` / `console.error` con contexto (IDs, dominio) pero nunca secretos.
- Webhooks registran errores con `console.error("Error verifying webhook", err)`.
- Añadir logging extra solo cuando facilite debugging y siempre documentado.

## 11. Extensiones futuras
- Nuevos dominios deben repetir el pipeline action/service/repo.
- Si agregas APIs externas, encapsúlalas en `src/services` y respeta caching.
- Documenta cambios estructurales tanto aquí como en `AGENTS.md` para mantener consistencia.
