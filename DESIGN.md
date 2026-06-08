# AXL Forge - Sistema de Diseño

Guía de referencia para mantener coherencia visual y UX en todo el proyecto.

## Identidad

- **Marca:** AXL Forge — tienda de hardware y PC gaming
- **Tagline:** "High Performance Hardware"
- **Idioma:** español en toda la UI visible
- **Logo:** `ControllerLogo` en `src/components/icons/Controller.tsx`
- **Tono:** técnico, directo, orientado a entusiastas

## Colores

### Color principal
- `--principal: #2563eb` (azul eléctrico)
- Usado en CTAs, acentos, links hover, badges del carrito, precios
- Tailwind: `bg-principal`, `text-principal`, `border-principal/30`, etc.

### Semánticos (shadcn/ui via OKLCH)
| Token | Light | Dark | Uso |
|-------|-------|------|-----|
| `--background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Fondo de página |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Texto principal |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` | Superficies de tarjetas |
| `--primary` | `oklch(0.205 0 0)` | `oklch(0.922 0 0)` | Botones primarios |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` | Errores, acciones destructivas |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Fondos secundarios, texto auxiliar |
| `--border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` | Bordes y separadores |

### Reglas
- Extender colores sólo vía `@theme` en `src/app/globals.css`
- No añadir colores hardcodeados fuera de CSS variables
- Usar opacidades con `/` de Tailwind: `bg-principal/90`, `border-border/40`

## Tipografía

| Familia | Variable | Uso |
|---------|----------|-----|
| Inter | `--font-inter` | Cuerpo de texto, UI general |
| JetBrains Mono | `--font-jetbrains-mono` | Código, badges técnicos, footer tag |

### Escala tipográfica
- Headings: `text-3xl` / `text-xl` / `text-lg` con `font-bold` o `font-black`
- Body: `text-sm` / `text-base`
- Labels/footers: `text-xs` / `text-[10px]`
- Tracking: `tracking-tight` en headings, `tracking-widest` en labels uppercase

## Espaciado y layout

- **Container:** `container mx-auto px-4 md:px-8`
- **Secciones:** `gap-16` entre secciones, `pb-20` en página
- **Navbar height:** `h-16`
- **Grid base:** `grid-cols-2 sm:grid-cols-3 md:grid-cols-4` (BentoGrid)
- **Cards:** `p-5` contenido interno

## Bordes y radios

Definidos en `globals.css` vía `--radius: 0.625rem`:

| Token | Valor | Uso típico |
|-------|-------|------------|
| `rounded-sm` | `calc(radius - 4px)` | Inputs pequeños |
| `rounded-md` | `calc(radius - 2px)` | Botones, badges |
| `rounded-lg` | `radius` | Cards estándar |
| `rounded-xl` | `calc(radius + 4px)` | Cards destacadas |
| `rounded-2xl` | `calc(radius + 8px)` | ProductCard |
| `rounded-3xl` | `calc(radius + 12px)` | BentoItem |
| `rounded-4xl` | `calc(radius + 16px)` | Hero elements |
| `rounded-full` | — | Avatares, badges, botones circulares |

## Sombras y efectos

- **Hover cards:** `hover:shadow-2xl hover:border-principal/30`
- **Backdrop blur:** `backdrop-blur` en navbar sticky
- **Gradient overlays:** `bg-linear-to-r from-principal to-principal/70 bg-clip-text text-transparent` para brand
- **Image hover zoom:** `transition-transform duration-500 group-hover:scale-110`
- **Overlay en imágenes:** `bg-black/40` con `group-hover:opacity-100`

## Animaciones y transiciones

- **Duración estándar:** `duration-300`
- **Transición universal:** `transition-all` o `transition-colors`
- **Mobile menu:** `transition-all duration-300 ease-in-out` con translate/opacity
- **Hover scale:** `hover:scale-[1.02]` en BentoItem, `hover:scale-105` en logo
- **Scrollbar custom:** `.custom-scrollbar` en `globals.css` con thumb `--principal`

## Componentes UI (shadcn/ui)

Disponibles en `src/components/ui/`:

| Componente | Variantes | Notas |
|------------|-----------|-------|
| `Button` | default, destructive, outline, secondary, ghost, link | Tamaños: xs, sm, default, lg, icon, icon-xs, icon-sm, icon-lg |
| `Card` | — | Contenedores semánticos |
| `Input` | — | Formularios |
| `Label` | — | Formularios |
| `Badge` | — | Tags, estados |
| `Dialog` | — | Modales |
| `Sheet` | — | Drawers laterales |
| `Separator` | — | Divisores |
| `Sonner` | — | Toast notifications |

### Patrones de uso
- **CTAs principales:** `Button` variant `default` o con `bg-principal`
- **Acciones secundarias:** `outline` o `ghost`
- **Añadir al carrito:** botón circular `rounded-full` con icono
- **Links de navegación:** `text-muted-foreground hover:text-principal transition-colors`

## Componentes de dominio

| Componente | Ubicación | Propósito |
|------------|-----------|-----------|
| `Navbar` | `src/components/Navbar.tsx` | Navegación global, búsqueda, carrito, auth |
| `Footer` | `src/components/Footer.tsx` | Links, contacto, redes sociales |
| `ProductCard` | `src/components/ProductCard.tsx` | Tarjeta de producto en listados |
| `BentoGrid` / `BentoItem` | `src/components/BentoGrid.tsx` | Grid de categorías en home |
| `CartDrawer` | `src/components/cart/CartDrawer.tsx` | Drawer lateral del carrito |
| `ModeToggle` | `src/components/ModeToggle.tsx` | Switch dark/light mode |
| `ThemeProvider` | `src/components/ThemeProvider.tsx` | Wrapper de next-themes |

## Dark mode

- Implementado vía `next-themes` con `attribute="class"`
- Default: `system`, con `enableSystem`
- Toggle: `ModeToggle` en navbar
- Prevenir hydration mismatch: `ThemeProvider` renderiza children sólo en cliente
- Variables dark en bloque `.dark` de `globals.css`

## Iconografía

- **Librería:** `lucide-react`
- **Logo custom:** `ControllerLogo` en `src/components/icons/Controller.tsx`
- **Tamaño estándar:** `w-4 h-4` / `w-5 h-5` / `w-6 h-6`
- **Icon buttons:** `p-2 hover:bg-secondary rounded-full`

## Responsive

| Breakpoint | Uso |
|------------|-----|
| `sm` (640px) | Grid 3 columnas, texto ajustado |
| `md` (768px) | Search visible, layout 2-4 columnas |
| `lg` (1024px) | Nav desktop, mobile menu oculto |

- Mobile menu: slide-down desde navbar con `fixed inset-x-0 top-16`
- Search: `hidden md:block` en desktop, siempre visible en mobile menu
- Logo text: `hidden min-[380px]:block`
- CTA login: texto corto en pantallas < 450px

## Accesibilidad

- `aria-label` en botones iconográficos (carrito, menú)
- `title` en links de perfil
- `lang="es"` en `<html>`
- `suppressHydrationWarning` en `<body>` para tema
- Focus visible: `focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]` (buttonVariants)
- Formularios: labels asociados, `aria-invalid` para errores

## Imágenes

- **Remoto permitido:** `placehold.co` (configurado en `next.config.ts`)
- **Locales:** `public/assets/` (cpu.jpg, gpu.jpg, ram.jpg, storage.jpg, motherboard.jpg, case.jpg)
- **Componente:** `next/image` con `fill` + `object-cover`
- **Placeholder:** `/placeholder.jpg` como fallback en ProductCard
- **Dark mode:** `dark:brightness-50` en imágenes de fondo

## Formularios

- **Stack:** React Hook Form + Zod + `@hookform/resolvers`
- **Componentes:** `Form`, `FormField`, `FormItem`, `FormLabel`, `FormMessage` de shadcn
- **Input base:** `bg-secondary/50 border border-transparent rounded-lg` → focus: `bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20`

## Feedback al usuario

- **Toasts:** `sonner` via `<Toaster />` en layout
- **Loading states:** deshabilitar CTAs con `disabled` + `isLoading`
- **Empty states:** por definir
- **Error states:** `console.error` + toast con mensaje claro

## Patrones de composición

- **cn()** para clases condicionales: `cn("base", condition && "modifier", className)`
- **cva** para variantes de componentes (ver `button.tsx`)
- **Group hover:** `group` en padre + `group-hover:` en hijos
- **Slot:** `asChild` pattern de Radix para composición flexible

_Última actualización: 17 de mayo de 2026_
