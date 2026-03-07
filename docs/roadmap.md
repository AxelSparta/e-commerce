# 🚀 AXL Forge - Roadmap Estratégico

Este documento detalla la visión, el progreso actual y los próximos pasos para el desarrollo de **AXL Forge**, un e-commerce de componentes de PC de alto rendimiento.

---

## 📅 Estado del Proyecto (Marzo 2026)
| Módulo | Estado | Notas |
| --- | --- | --- |
| **Infraestructura** | ✅ Completado | Next.js 16, Prisma (Neon), Tailwind 4, Biome. |
| **Autenticación** | ✅ Completado | Clerk + Webhooks para sincronización de DB. |
| **Perfil de Usuario** | ✅ Completado | Gestión de direcciones y datos básicos. |
| **Catálogo Base** | 🟡 En Progreso | Lista de productos funcional; filtros/detalle pendientes. |
| **Carrito** | 🟡 En Progreso | Lógica en DB lista; UI y flujo de usuario pendientes. |
| **Checkout & Pagos** | 🔴 Pendiente | Sin integración de pasarela ni flujo de orden. |
| **Dashboard Admin** | 🔴 Pendiente | CRUD de productos y gestión de órdenes. |
| **PC Builder** | 🔴 Pendiente | Característica diferencial (Fase 4). |

---

## 🎯 Objetivos de Ingeniería
1.  **Arquitectura Limpia:** Mantener el flujo `Action -> Service -> Repository -> Prisma`.
2.  **Rendimiento:** Maximizar el uso de React Server Components (RSC) y el nuevo React Compiler.
3.  **Seguridad:** RBAC estricto (Admin vs User) validado en el servidor.
4.  **UX Premium:** Animaciones fluidas, feedback instantáneo (Toasts) y diseño minimalista.

---

## 🛠 Fase 1: Consolidación del Core (Actual)
*Enfoque: Terminar las funcionalidades esenciales para que el sitio sea navegable y usable.*

- [x] **Auth & User Sync:** Clerk integrado con `/api/webhooks/clerk` para persistencia en Neon.
- [x] **Profile management:** CRUD de direcciones y edición de datos de usuario.
- [ ] **Catalog V1.1:**
    - [ ] Implementar filtros funcionales (Categoría, Precio) en `product.service`.
    - [ ] Página de Detalle de Producto (`/products/[slug]`) con carrusel de imágenes y especificaciones.
    - [ ] Buscador global en el Navbar.
- [ ] **Cart V1.0:**
    - [ ] Drawer/Modal de carrito accesible desde el Navbar.
    - [ ] Acciones para: Incrementar/Decrementar cantidad, Eliminar ítem.
    - [ ] Soporte para carrito de invitados (Guest Cart) usando localStorage y sincronización post-login.

---

## 💳 Fase 2: Transaccionalidad & Checkout
*Enfoque: Permitir que los usuarios realicen compras reales.*

- [ ] **Flujo de Checkout:**
    - [ ] Selección de dirección de envío (integrado con `AddressList`).
    - [ ] Resumen de orden y cálculo de impuestos/envío.
    - [ ] Integración con **Stripe** (Modo Test) para procesamiento de pagos.
- [ ] **Gestión de Órdenes:**
    - [ ] Creación de `Order` y `OrderItem` tras pago exitoso.
    - [ ] Pantalla "Mis Pedidos" en el perfil de usuario.
    - [ ] Envío de correos de confirmación (vía Resend/React Email).

---

## 🛡 Fase 3: Operaciones & Admin
*Enfoque: Herramientas para que el equipo gestione la tienda.*

- [ ] **Admin Dashboard:**
    - [ ] Panel de control con métricas rápidas (Ventas totales, Órdenes pendientes).
    - [ ] **Catálogo CRUD:** Interfaz para crear/editar productos, subir imágenes (vía Uploadthing) y gestionar stock.
    - [ ] **Gestión de Órdenes:** Cambiar estados (`PENDING` -> `PAID` -> `SHIPPED`).
- [ ] **Reviews & Social:**
    - [ ] Sistema de reseñas con estrellas y comentarios en la página de producto.
    - [ ] Moderación de reseñas desde el panel admin.

---

## 🖥 Fase 4: Especialización (PC Builder)
*Enfoque: Diferenciación en el mercado.*

- [ ] **PC Builder Tool:**
    - [ ] Wizard paso a paso: CPU -> Placa Base -> RAM -> etc.
    - [ ] Lógica de compatibilidad (ej: Socket CPU vs Socket Motherboard).
    - [ ] Botón "Añadir toda la build al carrito".
- [ ] **Optimización SEO & Performance:**
    - [ ] Generación de Metadata dinámica para productos.
    - [ ] Sitemap automático y optimización de imágenes (Next/Image).

---

## 📈 Backlog Técnico & Calidad
- [ ] **Testing:** Configurar Vitest para lógica de servicios y Playwright para el flujo de checkout.
- [ ] **CI/CD:** Pipeline en GitHub Actions para validación de tipos, linting (`biome check`) y builds.
- [ ] **I18n:** Soporte multi-idioma (ES/EN).
- [ ] **Dark/Light Mode:** Refinar tokens OKLCH para una experiencia visual coherente.

---

*Última actualización: 07 de marzo, 2026*
