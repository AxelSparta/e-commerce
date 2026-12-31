# Flujo de checkout

Cómo funciona una compra, desde que se elige la dirección hasta que Mercado Pago confirma el pago. Explica qué valida cada paso y por qué.

## Resumen

```text
/checkout (Server Component)
  └─ CheckoutForm: paso 1, dirección
       └─ PaymentForm: paso 2, "Ir a Mercado Pago"
            └─ createCheckoutPreferenceAction (Server Action)
                 └─ paymentService.createCheckoutPreference
                      ├─ orderService.createOrderFromCart  → orden PENDING (reutilizada)
                      └─ preference.create (MP)            → init_point
            └─ window.location = init_point                → el comprador paga en MP
MP ──POST──▶ /api/webhooks/mercadopago
              └─ orderService.confirmPayment               → PAID + stock + carrito vacío
MP ──redirect──▶ /checkout/success?external_reference=<orderId>
```

## 1. Página `/checkout` (`src/app/checkout/page.tsx`)
- Si no hay sesión, redirige a `/sign-in?redirect_url=/checkout`.
- Si el carrito está vacío, redirige a `/products`.
- Si el carrito tiene productos inactivos, no muestra el formulario: lista esos productos y ofrece un botón a `/products`.
- Si todo está bien, renderiza `CheckoutForm` con el carrito serializado y las direcciones del usuario.

## 2. Dirección (`CheckoutForm.tsx`)
- El paso 1 obliga a elegir una dirección guardada. Si el usuario no tiene ninguna, puede crearla desde el mismo diálogo del perfil.
- No se puede avanzar al paso 2 sin `addressId`.

## 3. Orden y preferencia (`PaymentForm.tsx` → `createCheckoutPreferenceAction`)
"Ir a Mercado Pago" llama a la Server Action, que delega en `paymentService.createCheckoutPreference` (`src/services/payment.service.ts`).

### 3.1 `orderService.createOrderFromCart`
Valida en el servidor; no confía en lo que mostró la UI:
- **Dirección:** tiene que existir y ser del usuario. Si no, lanza "La dirección de envío no es válida".
- **Productos activos:** si alguno se desactivó después de cargar la página, lanza un error con sus nombres.
- **Variantes:** cada variante tiene que pertenecer a su producto.
- **Stock:** valida, sin reservar, que la cantidad no supere el stock del producto, o el de la variante si la hay.
- **Total:** se calcula en el servidor con el precio de la variante o, si no tiene, el del producto.

Después guarda la orden con `orderRepository.upsertPendingForUser`:
- **Hay como máximo una orden `PENDING` sin pago por usuario.** Si ya existe, se reutiliza: se reemplazan la dirección, el total, los items y `createdAt`. Si no, se crea una nueva. Antes, cada clic creaba otra orden `PENDING`.
- `Order.shippingAddress` guarda una **copia** de la dirección (JSONB). Si después el usuario edita o borra la dirección, la orden conserva la original.

### 3.2 Preferencia de Mercado Pago
- `items` con el precio unitario de cada línea y `currency_id: "ARS"` (`ORDER_CURRENCY`).
- `external_reference` y `metadata.order_id`: el `id` de la orden. Así el webhook y la página de éxito saben qué orden es.
- `back_urls` a `/checkout/success` (éxito y pendiente) y a `/checkout` (fallo). `auto_return: "approved"` se envía sólo si `NEXT_PUBLIC_APP_URL` es `https`, porque MP lo rechaza con `localhost`.
- **Vence a la hora** (`expires` + `expiration_date_to`). Como la orden `PENDING` se reutiliza, una preferencia vieja no debe quedar pagable para siempre.
- `notification_url`: `${NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`.

Los errores de negocio llegan al usuario con su mensaje. Los de MP se registran con `console.error` y se muestra "Error al crear la preferencia de pago".

### 3.3 Redirección
La acción devuelve `init_point` y el cliente hace `window.location.href = initPoint`. **No se usa el componente `Wallet` ni `@mercadopago/sdk-react`:** el pago ocurre en el sitio de Mercado Pago (Checkout Pro).

## 4. Webhook (`src/app/api/webhooks/mercadopago/route.ts`)
El webhook es **la única fuente de verdad** del pago. La redirección a `/checkout/success` nunca marca una orden como pagada, porque el comprador puede cerrar la pestaña o manipular la URL.

### 4.1 Formato y firma
- **Sólo se procesa el formato webhook** (`?data.id=<id>&type=payment`). Por cada evento, MP manda también un duplicado en el formato IPN viejo (`?topic=payment&id=…` o `?topic=merchant_order&id=…`), cuya firma no sigue este esquema. Ese duplicado se responde con 200 sin procesarlo, para que MP no lo reintente.
- Cada aviso recibido y cada rechazo (400/401), con su motivo, se registran. Sin esos logs, un aviso rechazado es indistinguible de uno que nunca llegó.
- Exige los headers `x-signature` y `x-request-id`; si faltan, responde 400.
- Calcula el HMAC-SHA256 de `id:<data.id>;request-id:<x-request-id>;ts:<ts>;` con `MERCADOPAGO_WEBHOOK_SECRET` y lo compara con `v1` usando `timingSafeEqual`.
- Compara los largos antes, porque `timingSafeEqual` lanza si los buffers difieren. Una firma malformada responde 401, no 500.

### 4.2 Estado real del pago
No se confía en el cuerpo de la notificación: se consulta el pago a la API de MP (`Payment.get`) y se usa `metadata.order_id`. Si el pago no tiene `order_id`, se ignora con 200.

| Estado en MP | Acción |
| --- | --- |
| `approved` | `orderService.confirmPayment` (ver 4.3). Si confirma, `revalidateTag("products", { expire: 0 })`. |
| `refunded`, `charged_back` | `orderService.cancelRefundedPayment`: `PAID` → `CANCELLED` y devuelve el stock. Si la orden ya está `SHIPPED`, no la toca y lo registra para revisión manual. |
| `rejected`, `cancelled`, `pending`, `in_process` | Sólo se registra. La orden queda `PENDING` porque el comprador puede reintentar con la misma preferencia. |

Si MP responde que el pago no existe (404, por ejemplo con el id `123456` de "Simular notificación" del panel), se registra y se responde 200, porque reintentar no lo arregla. Cualquier otro fallo responde 500 para que MP reintente.

### 4.3 `confirmPayment`: idempotencia y validaciones
1. **Sólo una orden `PENDING` pasa a `PAID`.** Si ya está `PAID`, `SHIPPED` o `CANCELLED`, devuelve `already_processed` sin tocar nada. Los reintentos de MP no vuelven a vaciar el carrito ni a descontar stock.
2. **El monto y la moneda tienen que coincidir** con `Order.totalAmount` (comparados en centavos) y `ARS`. Si no coinciden, devuelve `amount_mismatch`, lo registra y la orden queda `PENDING`.
3. `orderRepository.transitionStatus` hace en **una transacción** el `updateMany` condicionado a `status = PENDING` (si otro webhook ganó la carrera, `changed: false`), guarda `paymentId` y descuenta el stock.
4. **Sobreventa:** si otra compra se llevó el stock entre el checkout y el pago, la orden igual queda `PAID` (el dinero ya se cobró), el stock queda negativo y se registra un `console.error` para revisión manual.
5. Vacía el carrito del usuario.
6. Manda el email de confirmación con Resend (`emailService`). Si falla, sólo lo registra: el pago ya está guardado y no hay que provocar un reintento de MP.

## 5. Página de resultado (`/checkout/success`)
Lee la orden por `external_reference`. `getOrderById` verifica que sea del usuario logueado. Según el estado muestra:
- `PAID` o `SHIPPED`: pago confirmado.
- `PENDING` con `collection_status=approved`: "confirmando". El webhook puede llegar después que el comprador.
- `PENDING`: pago pendiente.
- `CANCELLED`: orden cancelada.
- Orden ajena o inexistente: vista genérica.

No promete un email de confirmación, porque el envío puede fallar o no estar configurado.

## 6. Cancelaciones y devoluciones
- **Desde el admin** (`updateOrderStatus`): `PENDING` → `CANCELLED`, `PAID` → `SHIPPED` o `CANCELLED`. Cancelar una orden `PAID` devuelve el stock.
- **El dinero se devuelve a mano** desde el panel de MP. Al cancelar una orden pagada, el admin muestra un diálogo que avisa que no se hace la devolución y muestra el pago y el monto. Cuando después llega el webhook `refunded`, la orden ya está `CANCELLED` y no se hace nada más.

## 7. Variables de entorno
| Variable | Uso |
| --- | --- |
| `MERCADOPAGO_ACCESS_TOKEN` | SDK server-side (`src/lib/mercadopago.ts`). Si falta, el import lanza un error. |
| `MERCADOPAGO_WEBHOOK_SECRET` | Validar la firma del webhook. |
| `NEXT_PUBLIC_APP_URL` | `back_urls` y `notification_url`. En desarrollo tiene que ser una URL `https` pública (por ejemplo ngrok) para que MP llegue al webhook. En el panel de Developers de la app del vendedor de prueba también está configurada esa URL con el evento "Pagos"; `MERCADOPAGO_WEBHOOK_SECRET` es la clave secreta de esa configuración. |

## 8. Pendientes
- Verificar un dominio en Resend para que el email les llegue a los compradores.

---
_Última actualización: 22 de diciembre de 2026_
