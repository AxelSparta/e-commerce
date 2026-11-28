# Actualización del Esquema de Direcciones (Address)

Se ha modificado la estructura de las direcciones en el sistema para adaptarse mejor a las necesidades de localización (específicamente eliminando la obligatoriedad de campos internacionales como el país y añadiendo precisión para entregas urbanas).

## Cambios Realizados

### 1. Prisma Schema (`src/prisma/schema.prisma`)
- **Eliminado**: Campo `country` (String).
- **Añadido**: 
    - `number` (String?): Número de calle, opcional para casos de casas sin numeración.
    - `apartment` (String?): Campo para departamento, piso o lote.
    - `additionalInfo` (String?): Campo para datos adicionales o referencias.

### 2. Componente de Formulario (`src/components/profile/AddressDialog.tsx`)
- Se actualizó el esquema de validación **Zod** para reflejar la opcionalidad de los nuevos campos.
- Se reestructuró el layout del formulario:
    - Fila 1: Calle (2/3) y Número (1/3).
    - Fila 2: Depto/Piso/Lote y Código Postal.
    - Fila 3: Ciudad y Estado.
    - Fila 4: Datos adicionales (ancho completo).
- Se eliminó el input de "País".

### 3. Componente de Lista (`src/components/profile/AddressList.tsx`)
- Se cambió la visualización de la tarjeta de dirección:
    - Título: "Calle + Número".
    - Subtítulo: Incluye el departamento si existe, seguido de ciudad y estado.
    - Pie: Se muestra la información adicional en cursiva pequeña si está presente.

### 4. Proceso de Checkout (`src/app/checkout/CheckoutForm.tsx`)
- Se actualizó el resumen de la dirección seleccionada para mantener la consistencia con el nuevo formato (Calle + Número y Depto).

### 5. Tipado y Cliente de Prisma
- Se ejecutó `pnpm prisma generate` para actualizar los tipos en `@/generated/prisma/client`.
- Se eliminaron los castings temporales (`as any`) en los componentes una vez sincronizados los tipos del cliente con el nuevo esquema.

## Decisiones Tomadas

1. **Flexibilidad en Numeración**: Se decidió que el campo `number` sea opcional (`String?`) para contemplar zonas rurales o barrios donde la identificación es por lote o nombre de casa, permitiendo que la calle sea el único identificador si es necesario.
2. **Campo Amalgama (Apartment)**: Se utilizó un solo campo `apartment` para "Depto / Piso / Lote" para evitar saturar el esquema con múltiples campos pequeños, permitiendo que el usuario especifique su unidad de vivienda de forma flexible.
3. **Persistencia de Datos**: Al marcar los nuevos campos como opcionales en Prisma, se asegura que las operaciones existentes (como la creación de pedidos) sigan funcionando sin errores inmediatos de nulidad, aunque se recomienda migrar los datos.
4. **Eliminación de Country**: Se eliminó por completo bajo la premisa de que el e-commerce opera en un ámbito local o nacional específico donde el país es implícito, simplificando la experiencia del usuario.

## Comandos Recomendados

Para sincronizar estos cambios con la base de datos, ejecutar:

```bash
npx prisma migrate dev --name update_address_schema
```
