# Roadmap del E-commerce de Componentes de PC

Este documento detalla las funcionalidades futuras a implementar en el proyecto, estructuradas por fases para facilitar el desarrollo.

## 🛠️ Tecnologías Base
- **Frontend:** Next.js (App Router), Tailwind CSS, Shadcn UI.
- **Backend:** Next.js Server Actions.
- **Autenticación:** Clerk.
- **Base de Datos:** Neon DB (PostgreSQL).
- **ORM:** Prisma.

---

## 📍 Fase 1: Autenticación y Sincronización de Usuarios
- [x] **Configuración de Clerk:** Implementar `/sign-in` y `/sign-up` personalizados.
- [x] **Webhooks de Clerk:** Sincronizar la creación/actualización de usuarios en Clerk con la tabla `User` en Neon DB.
- [x] **Perfil de Usuario:** Página de perfil para que el usuario gestione su nombre y direcciones.
- [x] **Control de Roles:** Asegurar que solo usuarios con `role: ADMIN` puedan acceder a las rutas `/dashboard`.

## 🔍 Fase 2: Catálogo y Descubrimiento
- [ ] **Listado de Productos:** Página con grid de productos, paginación y ordenamiento (precio, novedades).
- [ ] **Filtros Avanzados:** Filtrado por categorías, rango de precio y atributos específicos (ej: Socket en CPUs, VRAM en GPUs).
- [ ] **Buscador:** Implementar búsqueda de productos por nombre o descripción.
- [ ] **Página de Detalle:** Mostrar imágenes (carousel), especificaciones técnicas, variantes (ej: color, capacidad) y stock disponible.

## 🛒 Fase 3: Carrito y PC Builder (Core de la Tienda)
- [ ] **Gestión de Carrito:**
    - [ ] Carrito local (persistente en localStorage) para invitados.
    - [ ] Sincronización con la DB al iniciar sesión.
- [ ] **PC Builder (Funcionalidad Estrella):** 
    - [ ] Herramienta para armar una PC paso a paso.
    - [ ] **Validación de Compatibilidad:** Lógica para verificar que el CPU sea compatible con el Socket de la Motherboard, que la fuente de poder sea suficiente, etc.
- [ ] **Wishlist:** Permitir a los usuarios guardar componentes para compras futuras.

## 💳 Fase 4: Checkout y Pagos
- [ ] **Flujo de Checkout:** Proceso de múltiples pasos (Dirección -> Envío -> Pago).
- [ ] **Integración de Pasarela:** Configurar Stripe o PayPal para procesar pagos reales.
- [ ] **Gestión de Pedidos:** Crear el registro en la tabla `Order` y `OrderItem` tras un pago exitoso.
- [ ] **Confirmación por Email:** Envío de correos automáticos (Resend) con el resumen de la compra.

## ⭐ Fase 5: Post-venta y Social
- [ ] **Historial de Pedidos:** Sección en el perfil para ver estados de envío y facturas.
- [ ] **Sistema de Reseñas:** Los usuarios que compraron un producto pueden calificarlo (estrellas) y dejar comentarios.
- [ ] **Reviews con Imágenes:** Permitir subir fotos de los componentes montados en sus PCs.

## 📊 Fase 6: Panel de Administración (Dashboard)
- [ ] **Gestión de Inventario (CRUD):** 
    - [ ] Crear, editar y eliminar productos/categorías.
    - [ ] Subida de imágenes (Uploadthing o Cloudinary).
- [ ] **Gestión de Pedidos:** Cambiar estados de órdenes (Pendiente, Pagado, Enviado, Cancelado).
- [ ] **Métricas:** Gráficos de ventas, productos más vendidos y nuevos usuarios.

---

## 📝 Notas de Implementación
- Se debe priorizar el **PC Builder** como diferenciador frente a otras tiendas.
- La base de datos ya cuenta con los modelos necesarios (`User`, `Product`, `Order`, `Review`, `Address`) definidos en `schema.prisma`.
