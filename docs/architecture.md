# Architecture Overview

## 1. Purpose
AXL Forge es un e-commerce construido con Next.js 16 App Router. Este documento resume cómo está organizado hoy el proyecto, cómo viajan los datos y qué decisiones técnicas condicionan el desarrollo.

## 2. Stack principal
- Framework: Next.js 16 con React Server Components por defecto y React Compiler habilitado.
- Lenguaje: TypeScript estricto.
- Estilos: Tailwind CSS 4, shadcn/ui, `tw-animate-css` y tokens OKLCH en `src/app/globals.css`.
- Auth: Clerk con middleware en `src/proxy.ts` y webhook en `/api/webhooks/clerk`.
- Datos: Prisma con cliente generado en `src/generated/prisma`, conectado a Neon PostgreSQL mediante `PrismaNeon`.
- Formularios: React Hook Form + Zod + server actions.
- Tooling: Biome para lint/format, `tsx` para scripts. Vitest y Playwright todavía no están integrados al flujo diario.

## 3. Capas y directorios
```text
src/
  app/            Rutas App Router y páginas server por defecto
  actions/        Server Actions para mutaciones
  services/       Reglas de negocio y orquestación
  repositories/   Acceso a Prisma exclusivamente
  components/     UI compartida y composiciones por dominio
  lib/            Singletons y utilidades
  types/          Tipos de aplicación
  generated/      Prisma Client generado
  prisma/         Schema, migraciones y seed
  proxy.ts        Middleware de Clerk + RBAC
```

## 4. Flujo de datos actual
Este flujo mantiene una separación clara de responsabilidades: los componentes solo presentan datos, los servicios contienen las reglas de negocio (validaciones, cálculos, autorización), los repositorios aíslan el lenguaje de consultas a la base de datos (Prisma). Así se puede probar cada capa por separado, cambiar el ORM sin afectar las reglas de negocio, y mantener las páginas y acciones livianas y predecibles.

### Lecturas
Server Component -> Service -> Repository -> Prisma

Ejemplos actuales:
- `src/app/products/page.tsx` consulta categorías y productos a través de servicios.
- `src/app/products/[slug]/page.tsx` carga el detalle del producto mediante `productService`.
- `src/app/profile/page.tsx` resuelve el perfil autenticado desde `userService`.

### Mutaciones
UI cliente -> Server Action -> Service -> Repository -> Prisma -> `revalidatePath`

Ejemplos actuales:
- `src/actions/user.actions.ts` gestiona actualización de perfil y direcciones.
- `src/actions/cart.actions.ts` agrega productos al carrito autenticado.

## 5. Estado de los dominios
### Catálogo
- Existe listado de productos con filtros por categoría, rango de precio y búsqueda.
- Existe página de detalle por slug.
- Falta consolidar mejor la UX del detalle y cerrar la interacción real con carrito desde la UI.

### Perfil
- Existe página de perfil autenticada.
- Existe CRUD de direcciones y edición básica del usuario.

### Carrito
- Existe persistencia en base de datos para usuarios autenticados.
- Sólo está implementada la operación de agregar ítems.
- Falta lectura del carrito, actualización de cantidades, eliminación, contador y drawer/UI.

### Admin
- `/dashboard` ya está protegido por RBAC.
- La página actual es sólo un placeholder; no existe aún CRUD de productos ni gestión de órdenes.

## 6. Autenticación y RBAC
- `auth()` de Clerk es la fuente de identidad en server actions y páginas protegidas.
- `src/proxy.ts` consulta el usuario local y su `role` para autorizar `/dashboard`.
- `/api/webhooks/clerk` sincroniza creación, actualización y borrado de usuarios con la tabla `User`.

## 7. Sistema de UI
- `src/app/layout.tsx` compone navegación global, tema y toaster.
- El proyecto mantiene una línea visual marcada por gradientes, superficies redondeadas y tokens OKLCH.
- La mayoría del copy del producto ya está en español, aunque aún hay restos de texto en inglés en el dashboard.

## 8. Datos y caché
- Las lecturas se resuelven mayormente en el servidor.
- Las mutaciones de perfil usan `revalidatePath`.
- No hay todavía una estrategia de caché avanzada ni invalidaciones por tags.

## 9. Restricciones arquitectónicas
- No acceder a Prisma fuera de repositorios.
- No meter reglas de negocio en componentes.
- No saltarse servicios desde acciones o páginas cuando la operación pertenece al dominio.
- Mantener nuevas features como slices verticales pequeñas.

## 10. Riesgos y deuda visible
- La documentación anterior no reflejaba el estado real del catálogo ni del carrito.
- Hay texto con problemas de codificación en varios archivos históricos.
- El dominio de carrito está a medio implementar: hay backend parcial sin experiencia completa de usuario.
- No hay test suite ni pipeline automático de validación.

## 11. Prioridad recomendada
El siguiente slice recomendado es cerrar `Cart V1` para usuarios autenticados: lectura del carrito, actualización de cantidades, eliminación de ítems y drawer en navegación. Es el punto con mayor impacto para destrabar checkout sin abrir demasiados frentes a la vez.
