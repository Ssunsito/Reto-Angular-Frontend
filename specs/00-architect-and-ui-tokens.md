# SPEC-00: Arquitectura SOLID, Rutas y Tokens UI

## 1. Alcance Semi-Senior
- Funcionalidades: F1 (Listado), F2 (Búsqueda), F3 (Paginación 5/10/20), F4 (Creación + validaciones), F5 (Menú contextual + Edición con ID bloqueado) y Routing.
- Fuera de alcance: F6 (Eliminación y modal D4).
- Restricción UI: CSS/SCSS puro, cero librerías de estilos o componentes externos.

## 2. Arquitectura SOLID
- **SRP:** Interceptores separados (`authorId` vs `error`), validadores puros, páginas (Smart) separadas de componentes de presentación (Dumb).
- **OCP:** Formulario único reutilizable para creación (F4) y edición (F5) configurado por estado de ruta.
- **DIP:** Las capas de presentación dependen de la clase abstracta `ProductRepository`, inyectada mediante `ProductApiService` en `app.config.ts`.

## 3. Design Tokens (Extraídos de Diseños D1–D3)
- `--bp-yellow`: `#F5DF66` (Botón primario "Agregar" / "Enviar")
- `--bp-yellow-hover`: `#EBD045`
- `--bp-yellow-disabled`: `#FDF4C3`
- `--bp-navy`: `#0F265C` (Textos institucionales y texto de botones)
- `--bp-bg-page`: `#F4F6F9` (Fondo general)
- `--bp-bg-surface`: `#FFFFFF` (Tarjetas, tabla y header)
- `--bp-bg-subtle`: `#EAECF2` (Botón "Reiniciar" y cabeceras de tabla)
- `--bp-border`: `#D5D8E0`
- `--bp-error`: `#D50707` (Borde de input inválido y mensajes de error)
- `--bp-text-primary`: `#1F2937`
- `--bp-text-secondary`: `#6B7280`

## 4. Rutas Planificadas
- `/products` -> Listado principal (F1–F3)
- `/products/new` -> Formulario de creación (F4)
- `/products/edit/:id` -> Formulario de edición (F5)
- `**` -> Redirección a `/products`