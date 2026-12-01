# SPEC-03: Creación de Producto Financiero y Validaciones (F4)

## 1. Navegación y Ubicación del Botón (Diseño D3)
- En `/products`, proyectar un botón primario amarillo (`#F5DF66`, texto `#0F265C`) con la etiqueta **"Agregar"** en el extremo superior derecho de la barra de búsqueda (usando el slot `[actions]` de `ProductSearchBarComponent` bajo el principio OCP).
- Al hacer clic, navegar a `/products/new`.

## 2. Formulario de Registro (Diseño D2)
- Tarjeta blanca centrada con encabezado **"Formulario de Registro"** y línea divisoria inferior.
- Grid de 2 columnas en escritorio y 1 columna en dispositivos móviles (`<= 640px`).
- Botones centrados al pie:
  - **"Reiniciar"** (estilo sutil `#EAECF2`): restablece todos los campos, estados `touched/dirty` y errores.
  - **"Enviar"** (estilo primario `#F5DF66`, deshabilitado en `#FDF4C3` mientras el formulario sea inválido, esté validando el ID o enviando datos). *Nota SDD:* Se adopta el texto "Enviar" fiel al mockup D2 en lugar de "Agregar" del texto narrativo.

## 3. Reglas de Validación
| Campo | FormControl | Reglas | Mensaje visual de error |
| :--- | :--- | :--- | :--- |
| ID | `id` | Requerido, 3–10 caracteres, verificación asíncrona (`verifyId`) con debounce de 300ms | `Este campo es requerido!` / `ID no válido!` (longitud o existente) |
| Nombre | `name` | Requerido, 5–100 caracteres | `Este campo es requerido!` / `Debe tener entre 5 y 100 caracteres.` |
| Descripción | `description` | Requerido, 10–200 caracteres | `Este campo es requerido!` / `Debe tener entre 10 y 200 caracteres.` |
| Logo | `logo` | Requerido | `Este campo es requerido!` |
| Fecha Liberación | `date_release` | Requerido, fecha local `>= hoy` (comparación `YYYY-MM-DD` sin desfase UTC) | `Este campo es requerido!` / `La fecha debe ser igual o mayor a la actual.` |
| Fecha Revisión | `date_revision` | Requerido, exactamente `+1 año` sobre `date_release`. Autocompletada al cambiar `date_release` y bloqueada con `readonly` (estilo visual D2) para que el validador síncrono se ejecute siempre | `Este campo es requerido!` / `Debe ser exactamente un año posterior a la liberación.` |

## 4. Integración con `ProductRepository` (Mock y API Real)
- `verifyId(id)`: En modo Mock valida contra los 12 productos semilla y los nuevos guardados en `localStorage` (ej. escribir `trj-crd` marcará error de ID existente).
- `create(product)`: Al completarse con éxito, muestra notificación de éxito mediante `NotificationService` y redirige a `/products`.
- Si ocurre un error local del Mock (que no pasa por `errorInterceptor`), el componente captura la excepción y la muestra visualmente en `NotificationService`.