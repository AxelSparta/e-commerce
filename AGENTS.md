# AXL Forge - Manual del Agente

Este archivo es la fuente de verdad para cualquier persona, humana o agente, que trabaje en el código. Síguelo antes de introducir nuevas convenciones.

## 1. Datos rápidos
- Next.js 16 App Router con React Server Components por defecto y React Compiler activado en `next.config.ts`.
- Runtime: Node 20 LTS+ con `pnpm` como único gestor de paquetes admitido.
- Estilizado: Tailwind CSS 4 + shadcn/ui + tokens OKLCH personalizados en `src/app/globals.css`.
- Autenticación: Clerk con `auth()` server-side, middleware en `src/proxy.ts` y webhook en `/api/webhooks/clerk`.
- ORM: Prisma sobre Neon PostgreSQL, cliente generado en `src/generated/prisma` y expuesto desde `src/lib/prisma.ts` mediante `PrismaNeon`.

## 2. Configuración del entorno
- Copia `.env` a `.env.local` y completa los secretos sin subirlos al repositorio.
- Variables base: `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET` y URLs de redirección de Clerk.
- Instala dependencias con `pnpm install`.
- Tras editar el esquema Prisma, ejecuta `pnpm prisma generate`.
- La semilla se ejecuta con `pnpm tsx src/prisma/seed.ts` y requiere acceso válido a Neon.

## 3. Comandos principales
- `pnpm dev` - servidor de desarrollo.
- `pnpm build` - build de producción.
- `pnpm start` - sirve `.next`.
- `pnpm lint` - `biome check`.
- `pnpm format` - `biome format --write`.
- `pnpm tsc --noEmit` - chequeo manual de tipos.

## 4. Pruebas y expectativas
- No hay suite automatizada configurada hoy.
- Si agregas unit tests, usa Vitest.
- Si agregas pruebas de navegador, usa Playwright.
- Documenta siempre los pasos de QA manual relevantes en cada entrega.

## 5. Base de datos y Prisma
- El esquema vive en `src/prisma/schema.prisma`.
- Las migraciones viven en `src/prisma/migrations/`.
- Usa `pnpm prisma migrate dev --name <mensaje>` para cambios locales de esquema.
- Nunca instancies `PrismaClient` fuera de `src/lib/prisma.ts`.
- Los repositorios importan desde `@/lib/prisma`, nunca desde `.prisma/client`.

## 6. Estructura actual del código
- `src/app` - rutas App Router: `(auth)`, `(store)`, `(dashboard)`, `/products`, `/profile`, `/test` y `/api`.
- `src/actions` - server actions para perfil y carrito.
- `src/services` - lógica de negocio y validaciones.
- `src/repositories` - acceso a Prisma exclusivamente.
- `src/components` - UI compartida, `ui`, `profile`, `products` e `icons`.
- `src/lib` - singletons y utilidades.
- `src/types` - tipos derivados o compartidos.
- `src/generated` - cliente Prisma generado.
- `src/store`, `src/hooks`, `src/features` - reservados para crecimiento futuro; hoy casi sin uso.

## 7. Contrato de flujo de datos
- No llames Prisma ni APIs externas directamente desde componentes.
- Flujo estándar para mutaciones: UI -> Server Action -> Service -> Repository -> Prisma.
- Flujo estándar para lecturas en páginas server: Server Component -> Service -> Repository -> Prisma.

## 8. Autenticación y RBAC
- Usa `auth()` de `@clerk/nextjs/server` para identificar al usuario actual.
- `src/proxy.ts` protege `/dashboard` y sólo permite acceso a usuarios con rol `ADMIN`.
- Los roles viven en la tabla `User` y se sincronizan desde Clerk en `userService.syncUser`.

## 9. Sistema de UI y estilo
- Extiende Tailwind 4 sólo mediante `@theme` en `globals.css`.
- Mantén la línea visual actual: gradientes, tokens OKLCH y textos deliberadamente en español.
- Usa `cn` para clases condicionales.
- Fuentes principales: Inter y JetBrains Mono vía `next/font`.

## 10. Estilo de código y formato
- Biome es obligatorio: 2 espacios, comillas dobles y formato consistente.
- Orden de imports: nativos -> terceros -> `@/` -> relativos.
- Prefiere `import type` cuando aplique.
- Archivos y carpetas en kebab-case; componentes en PascalCase; acciones en camelCase.

## 11. Manejo de errores
- Los servicios deben lanzar `Error` con mensajes claros.
- Las server actions deben envolver mutaciones en `try/catch` y devolver objetos `{ success, data?, error? }` cuando el flujo lo requiera.
- Registra fallos con `console.error` sin exponer secretos.
- Muestra feedback en UI con `sonner`.

## 12. Componentes cliente y formularios
- `"use client"` sólo cuando se necesiten hooks, estado o APIs del navegador.
- Formularios: React Hook Form + Zod.
- Deshabilita CTAs durante mutaciones con estados `isLoading` o equivalentes.

## 13. Datos y caché
- Prioriza Server Components para lecturas.
- Usa `revalidatePath` tras mutaciones.
- Si un fetch no debe cachearse, declara `cache: "no-store"` o la estrategia correspondiente.

## 14. Accesibilidad y UX
- Mantén navegación coherente para usuarios autenticados y anónimos.
- Conserva animaciones suaves y consistentes.
- Todo texto visible nuevo debe escribirse en español salvo que haya una razón clara para no hacerlo.

## 15. Imágenes y activos
- Los patrones remotos permitidos viven en `next.config.ts`.
- Activos locales en `public/`.
- Iconografía principal con `lucide-react`.

## 16. Secretos y entorno
- Nunca subas `.env`.
- Toda nueva variable debe documentarse también en `.env.example` cuando ese archivo exista o se incorpore.

## 17. Rendimiento y despliegue
- Evita patrones incompatibles con React Compiler.
- Antes de desplegar, valida al menos `pnpm lint` y `pnpm build`.

## 18. Reglas de desarrollo
- Actualiza `AGENTS.md` y los archivos pertinentes de `docs/` cada vez que cambie la arquitectura, el modelo de datos o el roadmap.
- Revisa `docs/roadmap.md` antes de elegir una nueva tarea.
- Trabaja en rebanadas verticales pequeñas; no mezcles refactors amplios con features nuevas.

## 19. MVP objetivo
1. Catálogo completo con filtros funcionales y página de detalle sólida.
2. Carrito usable con drawer, mutaciones completas y persistencia para usuario autenticado.
3. Checkout con Mercado Pago en sandbox mode, selección de dirección y creación de órdenes.
4. Perfil con historial básico de órdenes y gestión de direcciones.
5. Admin básico para CRUD de productos.

## 20. Routing y metadatos
- Rutas principales actuales: `(auth)`, `(store)`, `(dashboard)`, `/products`, `/profile`.
- Los metadatos SEO deben centralizarse en layouts y especializarse por ruta cuando aporte valor.

## 21. Estado y modelado de datos
- El estado cliente debe usarse sólo para UX y composición local.
- `src/store` queda reservado para estados globales más complejos si se vuelve necesario.
- Los enums de Prisma siguen siendo la fuente de verdad para roles y estados.

## 22. Observabilidad y logs
- Usa `console.info` para eventos relevantes y `console.error` para fallos.
- Nunca loguees secretos, tokens ni payloads sensibles completos.

## 23. QA manual mínimo
- Probar auth.
- Probar perfil y CRUD de direcciones.
- Probar acceso y redirección de `/dashboard`.
- Verificar responsive en store y profile.

## 24. Colaboración con agentes
- Este manual es el contrato operativo.
- Los mensajes de commit deben ser orientados a la acción: `feat: ...`, `fix: ...`, `docs: ...`.

_Última actualización: 26 de abril de 2026_
