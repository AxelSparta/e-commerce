# Flujo de Checkout - Arquitectura y Decisiones

Este documento explica detalladamente cómo funciona el proceso de compra en la plataforma, desde la selección de la dirección hasta la confirmación del pago con Mercado Pago.

## Flujo Paso a Paso

### 1. Selección de Dirección (`CheckoutForm.tsx`)
El proceso comienza con la selección de una dirección de envío guardada.
- **Por qué**: Separamos la dirección del pago para reducir la carga cognitiva del usuario.
- **Validación**: No se permite avanzar al paso 2 si no hay una `addressId` seleccionada. Si el usuario no tiene direcciones, se le invita a crear una mediante un diálogo que se sincroniza con el `address.service.ts`.

### 2. Creación de la Orden (`order.actions.ts`)
Al hacer clic en "Continuar al pago", el sistema ejecuta `createOrderAction`.
- **Qué hace**:
  1. Valida la sesión del usuario con Clerk.
  2. Obtiene los productos actuales del carrito desde la base de datos.
  3. Crea un registro en la tabla `Order` con estado `PENDING`.
  4. Crea los registros `OrderItem` correspondientes.
- **Decisión**: Creamos la orden *antes* del pago para tener una referencia interna (`orderId`) que podamos enviar a la pasarela de pagos. Esto permite trackear intentos de compra fallidos o abandonados.

### 3. Generación de Preferencia (`/api/checkout/preference`)
Una vez creada la orden en nuestra DB, el `PaymentForm.tsx` solicita una "Preferencia" a nuestra API interna.
- **Por qué Mercado Pago**: Se eligió Mercado Pago por su amplia adopción en Latinoamérica y su facilidad para procesar moneda local (ARS, MXN, etc.) y cuotas.
- **Lógica**: Enviamos el detalle de los productos, el ID de nuestra orden y las URLs de retorno (`back_urls`).
- **Metadata**: Incluimos `order_id` en la metadata de la preferencia. Esto es crucial para que, cuando Mercado Pago nos avise que el pago fue exitoso, sepamos qué orden marcar como pagada.

### 4. Interfaz de Pago (`@mercadopago/sdk-react`)
Mostramos el componente `Wallet` de Mercado Pago.
- **Decisión**: Usamos el componente oficial "Wallet" en lugar de un checkout personalizado (Brick) para maximizar la confianza del usuario y aprovechar el "Smart Option" que recuerda los métodos de pago del cliente.

### 5. Webhook de Notificación (`/api/webhooks/mercadopago`)
Cuando el usuario completa el pago en el portal de Mercado Pago, la pasarela envía un POST a nuestro webhook.
- **Flujo de Verificación**:
  1. Recibimos el `id` del pago.
  2. Consultamos directamente a la API de Mercado Pago usando nuestro `ACCESS_TOKEN` para verificar el estado real (evita falsificaciones).
  3. Si el estado es `approved`, extraemos el `order_id` de la metadata.
  4. Ejecutamos `orderService.confirmPayment(orderId, paymentId)`.
- **Decisión**: El webhook es la **única** fuente de verdad para confirmar el pago. Nunca confiamos en el redireccionamiento del frontend (`success_url`) para marcar una orden como pagada, ya que el usuario podría cerrar la pestaña antes de volver.

### 6. Confirmación y Limpieza
Tras el pago exitoso:
1. El estado de la `Order` pasa a `PAID`.
2. Se registra el `paymentId` externo para futuras auditorías o reembolsos.
3. El carrito del usuario se vacía (lógica dentro de `confirmPayment`).

## Resumen de Tecnologías Usadas
- **Server Actions**: Para la creación de la orden (seguridad y tipado).
- **Route Handlers (Next.js)**: Para el webhook y la creación de preferencias (comunicación server-to-server).
- **SDK de Mercado Pago**: Integración oficial para mayor estabilidad.
- **Metadata Mapping**: Puente de unión entre nuestra DB y el sistema externo de pagos.

---
_Última actualización: 26 de abril de 2026_
