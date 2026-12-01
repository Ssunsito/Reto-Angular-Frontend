# SPEC-02: Listado, Búsqueda y Cantidad de Registros (F1–F3)

## 1. Alcance Funcional
- **F1 (Listado - Diseño D1):** Cargar productos desde `GET /bp/products` mediante `ProductRepository`. Renderizar tabla con columnas: `Logo`, `Nombre del producto`, `Descripción` (tooltip), `Fecha de liberación` (tooltip), `Fecha de reestructuración` (tooltip).
- **F2 (Búsqueda):** Input superior izquierdo con placeholder `Search...`. Filtrado reactivo en tiempo real (case-insensitive) por `name`, `description` o `id`.
- **F3 (Cantidad de registros):** Pie de tabla con contador de resultados mostrados a la izquierda (`N Resultados` / `1 Resultado`) y `<select>` a la derecha con opciones `5`, `10` y `20` (valor inicial: `5`).

## 2. Reglas de Presentación y Casos Borde
- **Logos:** Avatar circular de `40x40px`. Si la URL de imagen falla o está vacía, renderizar fallback circular con las iniciales del producto (ej. `TC`) siguiendo el estilo visual de D1.
- **Fechas sin desfase UTC:** La API devuelve `date_release` y `date_revision` en formato ISO (`2023-02-01T00:00:00.000+00:00`). El pipe `bpDate` debe formatear a `DD/MM/YYYY` extrayendo `YYYY-MM-DD` sin convertir a zona horaria local para evitar retrocesos de un día en Ecuador (UTC-5).
- **Estados de vista:**
  1. *Loading:* Mostrar tabla *skeleton* animada (5 filas simuladas).
  2. *Error:* Mostrar mensaje con botón "Reintentar" que vuelve a invocar `getAll()`.
  3. *Vacío:* Mostrar mensaje amigable si no hay productos o la búsqueda no arroja coincidencias.
- **Responsive Design:** Contenedor con scroll horizontal estilizado (como en D1) para dispositivos móviles/tablet.

## 3. Arquitectura de Componentes (SOLID)
- `ProductListPageComponent` (Smart): Orquesta estado con Angular Signals (`products`, `searchTerm`, `pageSize`, `isLoading`, `hasError`) y `computed()` para filtrado y paginación.
- `ProductSearchBarComponent` (Dumb): Encapsula el input de búsqueda y expone un slot `<ng-content select="[actions]" />` para añadir el botón "Agregar" en Etapa 2 sin modificar su código interno (OCP).
- `ProductTableComponent` (Dumb): Renderiza la tabla D1, tooltips en CSS puro y el estado skeleton.