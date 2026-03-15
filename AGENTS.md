# AXL Forge – Manual del Agente

Este archivo es la fuente de verdad para cualquier persona (humano o agente) que trabaje en el código. Síguelo al pie de la letra antes de introducir nuevas convenciones.

## 1. Datos Rápidos
- Next.js 16 App Router con React Server Components por defecto; React Compiler activado en `next.config.ts`.
- Runtime: Node 20 LTS+ con `pnpm` (lockfile incluido). Usa `corepack enable pnpm` si es necesario.
- Estilizado: Tailwind CSS 4 + shadcn/ui + tokens oklch personalizados en `src/app/globals.css`.
- Autenticación: Clerk (server-side `auth()` + paquetes de cliente) con RBAC vía `src/proxy.ts` y sincronización por webhook en `/api/webhooks/clerk`.
- ORM: Prisma apuntando a Neon PostgreSQL, cliente generado en `src/generated/prisma` y envuelto en `src/lib/prisma.ts` usando el adaptador de Neon.

## 2. Configuración del Entorno
- Copia `.env` a `.env.local` y completa **sin** subir secretos. Claves requeridas: `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, URLs de redirección de Clerk.
- Instala dependencias con `pnpm install`. No se admite otro gestor de paquetes.
- Genera el cliente de Prisma tras editar el esquema: `pnpm prisma generate` (la ruta está personalizada, nunca importes desde `.prisma/client`).
- Semilla de datos con `pnpm tsx src/prisma/seed.ts` (requiere variables de entorno + acceso a Neon).

## 3. Comandos Principales (ejecutar con pnpm)
- `pnpm dev` – Servidor de desarrollo de Next.js.
- `pnpm build` – Bundle de producción (ejecuta lint/type checks); usar antes de abrir PRs.
- `pnpm start` – Sirve la salida de `.next`.
- `pnpm lint` – Biome lint + reglas en `biome.json` (sangría de 2 espacios, `noUnknownAtRules` desactivado para Tailwind 4).
- `pnpm format` – Escritura del formateador Biome. Ejecutar tras ediciones grandes.
- `pnpm tsc --noEmit` – Verificación de tipos manual.

## 4. Pruebas y Expectativas
- No hay suite de pruebas automatizadas aún.
- Para unitarias: Vitest; ejecutar con `pnpm exec vitest run src/.../file.test.ts`.
- Para flujos de navegador: Playwright; ejecutar con `pnpm exec playwright test tests/example.spec.ts`.
- Validar funciones vía páginas en `src/app/test` o rutas relevantes y documentar pasos manuales en PRs.

## 5. Flujo de Base de Datos y Prisma
- Esquemas en `src/prisma/schema.prisma`; migraciones en `src/prisma/migrations/`.
- Usa `pnpm prisma migrate dev --name <mensaje>`.
- El adaptador `PrismaNeon` es obligatorio; nunca instancies `PrismaClient` sin él.
- Los repositorios deben importar de `@/lib/prisma`, no directamente del cliente generado.

## 6. Estructura de Código (Arquitectura Limpia)
- `/app` – Rutas `(auth)`, `(store)`, `(dashboard)`, `/products`, `/profile`, `/test`, y APIs en `/app/api`.
- `/actions` – Server Actions con `"use server"`; lógica mínima (auth, validación, llamada a servicios, `revalidatePath`).
- `/services` – Orquestación de lógica de negocio y validación de permisos.
- `/repositories` – Consultas Prisma únicamente.
- `/components` – UI compartida; `ui` (shadcn), `profile` (composiciones de usuario), `icons` (SVGs).
- `/lib` – Singletons y utilidades (`prisma`, `utils`).
- `/types` – Tipos de nivel de proyecto basados en Prisma.

## 7. Contrato de Flujo de Datos
- **Nunca** llamar a Prisma o APIs externas directamente desde componentes o servicios saltándose las capas.
- Flujo estándar: UI (Server Component) → Server Action → Service → Repository → Prisma.

## 8. Autenticación y RBAC
- Usa `auth()` de `@clerk/nextjs/server` para el ID de usuario actual.
- `src/proxy.ts` (middleware) protege `/dashboard` y redirige no-admins.
- Los roles viven en la tabla `User` (`Role` enum). Sincronización vía webhook en `userService.syncUser`.

## 9. Sistema de UI y Estilo
- Tailwind CSS 4 importado en `globals.css`. Extender solo vía bloques `@theme`.
- Usa degradados personalizados y colores oklch (`--principal`).
- Fuentes: Inter + JetBrains Mono vía `next/font`.
- Usa la utilidad `cn` para clases condicionales.

## 10. Estilo de Código y Formato
- Biome obligatorio: 2 espacios, comillas dobles, comas finales válidas.
- Orden de importación: Nativos → Terceros → `@/` → Relativos.
- Preferir `import type`. Nombres en kebab-case para archivos/carpetas, PascalCase para componentes React, camelCase para acciones.

## 11. Manejo de Errores
- Servicios lanzan `Error` con mensajes traducidos.
- Server Actions envuelven llamadas en `try/catch` y retornan `{ success, data?, error? }`.
- Mostrar errores en UI vía `sonner` toasts.

## 12. Componentes de Cliente y Formularios
- `"use client"` solo cuando sea necesario (hooks/estado).
- Formularios: React Hook Form + Zod.
- Deshabilitar botones con `isLoading` durante mutaciones.

## 13. Obtención de Datos y Caché
- Server Components consumen servicios (`productService.getProductsWithImages`).
- Control de caché con `revalidate` o `cache: "no-store"`.
- Usar `revalidatePath` tras mutaciones.

## 14. Accesibilidad y UX
- Navegación con wrappers `SignedIn/SignedOut`.
- Animaciones consistentes (`duration-300`, `transition-colors`).
- Textos en español de forma deliberada.

## 15. Imágenes y Activos
- Patrones remotos permitidos en `next.config.ts`.
- Activos locales en `public/`. Iconos de `lucide-react`.

## 16. Secretos y Entorno
- Nunca subir `.env`. Documentar claves nuevas en `.env.example`.

## 17. Rendimiento y Despliegue
- Evitar patrones no soportados por React Compiler.
- Ejecutar `pnpm lint && pnpm build` antes de desplegar.

## 18. Reglas de Desarrollo
- **Documentación**: Actualizar cada archivo correspondiente en `/docs` (arquitectura, base de datos, etc.) cada vez que se realicen cambios estructurales o lógicos.
- **Roadmap**: Tener en cuenta el `docs/roadmap.md` para priorizar tareas y asegurar que el desarrollo sigue la visión establecida.
- Trabajar en rebanadas verticales pequeñas. No mezclar refactorizaciones con nuevas funciones.

## 19. Producto Mínimo Viable (MVP)
Para el lanzamiento inicial, el sistema debe contar con:
1. **Catálogo Completo**: Filtros funcionales por categoría/precio y páginas de detalle de producto detalladas.
2. **Carrito de Compras**: Drawer funcional, persistencia en DB para usuarios logueados y soporte básico para invitados.
3. **Flujo de Pago (Checkout)**: Integración con Stripe (Modo Test), selección de dirección y creación de órdenes.
4. **Gestión de Perfil**: Historial de órdenes básico y gestión de direcciones.
5. **Admin Básico**: CRUD de productos para gestionar el inventario inicial.

## 20. Routing y Metadatos
- App Router: `(auth)`, `(store)`, `(dashboard)`.
- Metadatos para SEO centralizados en `layout.tsx` y personalizados por ruta.

## 21. Estado y Modelado de Datos
- Estado del cliente solo para UX.
- Zustand en `src/store` para estados globales complejos (futuro).
- Enums de Prisma como fuente de verdad.

## 22. Observabilidad y Logs
- `console.info` para flujos críticos, `console.error` para fallos. Nunca loguear secretos.

## 23. QA Manual
- Probar flujos de auth, CRUD de direcciones y redirecciones de admin antes de cada entrega.
- Verificar diseño responsivo.

## 24. Colaboración con Agentes
- Este manual es el contrato.
- Mensajes de commit orientados a la acción (`feat: add...`, `fix: sync...`).

_Última actualización: 15 de marzo, 2026_
