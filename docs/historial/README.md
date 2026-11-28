# Historial de cambios

Registros versionados de fases y slices ya cerrados. Cada archivo se llama `AAAA-MM-DD-<tema>.md` y describe lo que se hizo en ese momento. No se actualizan después: para ver el estado actual, leé `docs/architecture.md`, `docs/database.md` y `docs/checkout-flow.md`.

| Archivo | Contenido |
| --- | --- |
| `2026-04-29-esquema-direcciones.md` | Campos nuevos de `Address` (`number`, `apartment`, `additionalInfo`) y se quitó `country`. |
| `2026-07-14-fase-3-optimizacion.md` | Fase 3: SEO técnico, caché, imágenes, accesibilidad, Zod centralizado y webhook de Clerk. |
| `2026-07-21-slice-4.5-ordenes.md` | Slice 4.5: gestión de órdenes en el admin. |
| `2026-07-21-slice-4.5-4.7-ordenes-categorias.md` | Slices 4.5 y 4.7: órdenes y CRUD de categorías en el admin (versión resumida). |
| `2026-07-21-slice-4.8-usuarios.md` | Slice 4.8: listado de usuarios en el admin. |

Los registros de las fases 4.9.x están en `docs/roadmap.md` y en la descripción de cada PR.

`docs/cambios/` es otra cosa: guarda los registros locales de cada sesión de trabajo y está en `.gitignore`.
