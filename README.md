# AXL Forge

Tienda online de hardware con carrito, pagos con Mercado Pago, armador de PC y panel de administración. Hecha con Next.js 16, Prisma y PostgreSQL.

> **Es una demo.** Los pagos son de prueba: no se cobra dinero real ni se envían productos. Los precios y el stock son de referencia.

- [Probar la demo](#probar-la-demo)
- [Funcionalidades](#funcionalidades)
- [Instalación local](#instalación-local)
- [Configurar los servicios](#configurar-los-servicios)
- [Publicar la demo](#publicar-la-demo)
- [Problemas frecuentes](#problemas-frecuentes)
- [Desarrollo](#desarrollo)

## Probar la demo
Sirve tanto para la versión publicada como para una [instalación local](#instalación-local). El recorrido completo lleva unos 5 minutos.

### 1. Entrar a la tienda
Podés recorrer el catálogo sin cuenta. Para comprar, guardar favoritos u opinar, registrate con **Iniciar sesión**.

Si no querés usar tu email, inventá uno que termine en `+clerk_test`, por ejemplo `ana+clerk_test@example.com`. Cuando pida el código de verificación, escribí `424242`. Funciona mientras la demo use claves de desarrollo de Clerk.

### 2. Armar el carrito
- En **Armá tu PC**, elegí un procesador: sólo vas a ver los mothers y las memorias compatibles.
- O entrá a **Tienda**, elegí un producto y tocá **Añadir al carrito**.

### 3. Pagar con Mercado Pago
**No uses tu cuenta real de Mercado Pago ni una tarjeta real.** El vendedor es una cuenta de prueba, y Mercado Pago rechaza el pago si una sola de las partes es de prueba.

1. Pedile al dueño del repositorio el usuario y la contraseña del **comprador de prueba**. No están acá para que nadie los cambie. Si instalaste el proyecto, [creá el tuyo](#mercado-pago).
2. Abrí la tienda en una **ventana de incógnito**, para que no se mezcle con tu sesión de Mercado Pago.
3. En el carrito, tocá **Finalizar compra**, cargá una dirección (puede ser inventada) y seguí hasta **Ir a Mercado Pago**.
4. Iniciá sesión con el comprador de prueba. Si pide un código por email, son los **últimos 6 dígitos del User ID** de esa cuenta.
5. Pagá con una de estas tarjetas de prueba:

| Tarjeta | Número | Código | Vencimiento |
| --- | --- | --- | --- |
| Mastercard | `5031 7557 3453 0604` | `123` | `11/30` |
| Visa | `4509 9535 6623 3704` | `123` | `11/30` |
| American Express | `3711 803032 57522` | `1234` | `11/30` |

El **nombre del titular** decide el resultado. Con `APRO` y `OTHE`, usá el DNI `12345678`.

| Titular | Resultado en Mercado Pago | Qué pasa en la tienda |
| --- | --- | --- |
| `APRO` | Aprobado | La orden pasa a **Pagada**, baja el stock y se vacía el carrito. |
| `OTHE` | Rechazado | La orden sigue **Pendiente** y podés reintentar. |
| `CONT` | Pendiente | La orden sigue **Pendiente**. |

Datos tomados de la [documentación de Mercado Pago](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/integration-test/test-purchases). Si alguno deja de funcionar, revisalos ahí.

### 4. Ver el resultado
- En **Mi perfil → Mis pedidos** está la compra con su estado. Puede tardar unos segundos en figurar como pagada, porque la confirmación llega por webhook.
- En la página de un producto que pagaste aparece el formulario para dejar una **reseña**.
- El email de confirmación sólo llega si la demo tiene [un dominio verificado en Resend](#resend-opcional).

### 5. Panel de administración
Está en `/dashboard` y necesita una cuenta con rol `ADMIN`: pedíselo al dueño, o [asignátelo](#crear-un-administrador) si instalaste el proyecto. Ahí podés:
- Crear y editar productos, subir imágenes y ponerlos en oferta con **Precio anterior**.
- Ver el detalle de cada orden, marcarla como enviada o cancelarla. Cancelar una orden pagada repone el stock, pero **no devuelve el dinero**: eso se hace en Mercado Pago.
- Ocultar reseñas, organizar categorías y ver los usuarios registrados.

## Funcionalidades
- **Catálogo:** búsqueda, filtros, orden, paginación, ofertas y variantes con precio y stock propios.
- **Armá tu PC:** filtra por socket y tipo de memoria. No controla las medidas del gabinete ni la potencia de la fuente.
- **Cuenta:** perfil, direcciones, favoritos, pedidos y reseñas, sólo para quien compró el producto.
- **Pagos:** Checkout Pro de Mercado Pago. La orden se confirma con un webhook firmado, que tolera avisos repetidos y verifica el monto.
- **Admin:** métricas, productos, categorías, órdenes, reseñas y usuarios. Avisa sobreventas, devoluciones parciales y contracargos.
- **SEO:** metadatos, JSON-LD, sitemap y `robots.txt`.

**Stack:** Next.js 16 (App Router, Cache Components, React Compiler) · TypeScript · Tailwind CSS 4 + shadcn/ui · Clerk · Prisma 7 + PostgreSQL (Neon) · Mercado Pago · Cloudinary · Resend · Zod · Vitest · Biome

## Instalación local

### Requisitos
- Node 22.12 o superior y [pnpm](https://pnpm.io/installation).
- Cuentas en [Neon](https://neon.tech), [Clerk](https://clerk.com), [Mercado Pago Developers](https://www.mercadopago.com.ar/developers) y [Cloudinary](https://cloudinary.com). [Resend](https://resend.com) es opcional.
- [ngrok](https://ngrok.com) u otro túnel `https`. Sin él, Clerk y Mercado Pago no pueden avisarle nada a tu computadora.

### Pasos
```bash
git clone https://github.com/AxelSparta/e-commerce.git
cd e-commerce
pnpm install
cp .env.example .env          # completalo con la sección siguiente
pnpm prisma generate          # genera el cliente de la base
pnpm prisma migrate deploy    # crea las tablas
pnpm seed:catalog             # 22 categorías y 110 productos con imágenes
```

Después, en dos terminales:
```bash
ngrok http 3000               # copiá la URL https en NEXT_PUBLIC_APP_URL
pnpm dev                      # iniciá la app con el .env ya completo
```

Abrí la tienda desde la URL de ngrok, no desde `localhost`, así Mercado Pago te devuelve al mismo sitio y no perdés la sesión.

`pnpm seed:catalog` se puede repetir: crea sólo lo que falta. **No uses `src/prisma/seed.ts` en una base con datos:** borra todas las órdenes, los carritos y los productos.

## Configurar los servicios
Nunca subas el `.env` al repositorio.

| Variable | Obligatoria | De dónde sale |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Neon → Connect. PostgreSQL 15 o superior. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Sí | Clerk → API Keys. |
| `CLERK_WEBHOOK_SECRET` | Sí | Clerk, al crear el webhook. |
| `NEXT_PUBLIC_CLERK_*_URL` | Sí | Ya vienen completas en `.env.example`. |
| `MERCADOPAGO_ACCESS_TOKEN` | Sí | Credenciales de la app del vendedor de prueba. |
| `MERCADOPAGO_WEBHOOK_SECRET` | Sí | Clave secreta de los webhooks de esa app. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Para cargar el catálogo y subir imágenes | Cloudinary → Settings → API Keys. |
| `NEXT_PUBLIC_APP_URL` | Sí | URL pública `https`, sin barra final. |
| `RESEND_API_KEY`, `EMAIL_FROM` | No | Resend. Sin ellas no se mandan emails. |

### Clerk
1. Creá una aplicación y copiá sus claves.
2. En **Webhooks**, agregá un endpoint a `https://TU-URL/api/webhooks/clerk` con los eventos `user.created`, `user.updated` y `user.deleted`.
3. Copiá el *signing secret* en `CLERK_WEBHOOK_SECRET`.

Hacelo **antes de registrarte en la tienda**. Ese webhook crea al usuario en la base: sin él podés iniciar sesión, pero no comprar.

### Mercado Pago
1. En [Tus integraciones](https://www.mercadopago.com.ar/developers/panel/app), creá una aplicación con Checkout Pro.
2. En **Cuentas de prueba**, creá un **vendedor** y un **comprador**, los dos de Argentina.
3. En una ventana de incógnito, entrá al panel **con el vendedor de prueba**, creá ahí otra aplicación y copiá su Access Token en `MERCADOPAGO_ACCESS_TOKEN`.
4. En esa misma aplicación, configurá los webhooks con `https://TU-URL/api/webhooks/mercadopago` y el evento **Pagos**. Copiá la clave secreta en `MERCADOPAGO_WEBHOOK_SECRET`.
5. Guardá el usuario, la contraseña y el User ID del comprador para [pagar](#3-pagar-con-mercado-pago).

### Cloudinary
La API key necesita permiso para crear y borrar archivos. Si cambiás `CLOUDINARY_CLOUD_NAME`, reiniciá la app o volvé a compilar.

### Resend (opcional)
- **Con dominio propio:** verificalo en [resend.com/domains](https://resend.com/domains) y usá `EMAIL_FROM="AXL Forge <pedidos@tudominio.com>"`.
- **Sin dominio:** usá `EMAIL_FROM="AXL Forge <onboarding@resend.dev>"`. Sólo entrega al email de tu cuenta de Resend. Gmail y Outlook no sirven como remitente.

### Crear un administrador
Registrate en la tienda y cambiá tu rol en la base, por ejemplo desde el editor SQL de Neon:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'tu@email.com';
```

## Publicar la demo
Ejemplo con Vercel; en otro hosting los pasos son equivalentes.

1. Usá una base **separada** de la de desarrollo. Con su `DATABASE_URL` en tu `.env`, corré `pnpm prisma migrate deploy` y `pnpm seed:catalog`. Hacelo antes de compilar: el build genera las páginas de los productos.
2. Importá el repositorio y cargá todas las variables. Como **Build Command**, poné:
   ```bash
   pnpm prisma generate && pnpm build
   ```
3. Con la URL definitiva, actualizá `NEXT_PUBLIC_APP_URL` y volvé a desplegar: esa variable se fija al compilar.
4. Cambiá la URL en los webhooks de Clerk y de Mercado Pago.
5. Hacé una compra con `APRO` y comprobá que la orden quede **Pagada**.

Para una demo:
- Dejá las claves de **desarrollo** de Clerk (`pk_test_…`): son las que funcionan en `*.vercel.app` y permiten los emails `+clerk_test`. Tienen un límite de 100 usuarios.
- Dejá las credenciales del **vendedor de prueba** de Mercado Pago. Con las de una cuenta real se cobraría de verdad.
- Dale el rol `ADMIN` sólo a gente de confianza: puede cambiar el catálogo y ver nombres y emails.

## Problemas frecuentes
| Problema | Causa y solución |
| --- | --- |
| "Una de las partes con la que intentás hacer el pago es de prueba" | Estás usando tu cuenta real de Mercado Pago. Entrá con el comprador de prueba, en incógnito. |
| Pagaste y la orden sigue **Pendiente** | No llegó el webhook. Revisá que el túnel esté abierto, que `NEXT_PUBLIC_APP_URL` sea la URL actual y que el secreto sea el de esa aplicación. |
| "Usuario no encontrado", o el carrito falla con la sesión iniciada | El webhook de Clerk no estaba configurado cuando te registraste. Configuralo y editá tu perfil en Clerk, o registrate de nuevo. |
| `/dashboard` te manda a la home | Tu usuario no tiene el rol `ADMIN` en la base. |
| `hostname "res.cloudinary.com" is not configured` | Falta `CLOUDINARY_CLOUD_NAME`, o cambió sin reiniciar la app. |
| Cloudinary responde `missing permissions` | La API key no tiene permiso para crear archivos. |
| Resend responde 403 | El dominio de `EMAIL_FROM` no está verificado, o el destinatario no es el de tu cuenta. |

## Desarrollo
| Comando | Qué hace |
| --- | --- |
| `pnpm dev` / `pnpm dev:turbo` | Servidor de desarrollo con webpack / Turbopack. |
| `pnpm build` / `pnpm start` | Build y servidor de producción. |
| `pnpm lint` / `pnpm format` | Revisa / formatea el código con Biome. |
| `pnpm typecheck` | Revisa los tipos. |
| `pnpm test` | Tests con Vitest. |
| `pnpm seed:catalog` | Carga el catálogo de demostración. |

GitHub Actions corre lint, tipos y tests en cada PR.

```text
src/
  app/            Rutas: tienda, /arma-tu-pc, /profile, /checkout, /dashboard, /api/webhooks
  actions/        Server Actions
  services/       Reglas de negocio
  repositories/   Único lugar que usa Prisma
  components/     UI compartida
  lib/            Utilidades, validaciones y clientes
  prisma/         Esquema, migraciones y catálogo de demostración
  proxy.ts        Middleware: sesión y rol de admin
tests/            Tests con Vitest
```

Flujo de datos: `UI → Server Action → Service → Repository → Prisma`.

### Documentación
- [`AGENTS.md`](AGENTS.md): convenciones del código.
- [`docs/architecture.md`](docs/architecture.md): arquitectura y deuda técnica.
- [`docs/checkout-flow.md`](docs/checkout-flow.md): flujo de compra y webhook.
- [`docs/database.md`](docs/database.md): modelo de datos y migraciones.
- [`docs/roadmap.md`](docs/roadmap.md): estado y próximas tareas.
