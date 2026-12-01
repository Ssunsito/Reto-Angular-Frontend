# SPEC-05: Corrección de Tooltips UI y Eliminación de Producto (F6)

## 1. Corrección de Tooltips en `ProductTableComponent`
- **Causa raíz:** `.table-wrapper` usa `overflow-x: auto`, lo que fuerza `overflow-y: auto` y recorta los tooltips que se proyectan por encima del `<thead>`.
- **Solución CSS pura:**
  - Proyectar los tooltips hacia abajo (`top: calc(100% + 8px)`) sobre el área del cuerpo de la tabla.
  - Añadir alineación hacia la izquierda (`.info-badge--end`) en la última columna ("Fecha de reestructuración") para evitar recortes contra el borde derecho.
  - Garantizar una altura mínima (`min-height: 180px`) en `.table-wrapper` para que ni el tooltip ni el menú contextual de 2 opciones se recorten cuando haya un solo resultado.

## 2. Funcionalidad F6: Eliminar Producto
- **Menú contextual (D3):** Añadir la opción **"Eliminar"** debajo de **"Editar"** dentro del dropdown de cada fila (con estilo sutil de acción destructiva al hacer hover).
- **Modal de confirmación (D4):** Componente reutilizable `ConfirmModalComponent` en CSS puro (`shared/components/`):
  - Fondo oscuro translúcido (*backdrop*) con cierre al hacer clic fuera o presionar `Escape` (deshabilitado mientras procesa la eliminación).
  - Mensaje fiel a D4: `¿Estás seguro de eliminar el producto {nombre}?`
  - Separador horizontal y dos botones de igual ancho: **"Cancelar"** (`#EAECF2`) y **"Confirmar"** (`#F5DF66`).
  - *Nota SDD:* El texto narrativo de F6 menciona "Eliminar" para el botón de acción mientras que el diseño D4 muestra "Confirmar". Se adopta **"Confirmar"** fiel al mockup D4 y se expone como `input()` configurable en el modal (OCP).
- **Flujo de eliminación:**
  - **Cancelar:** Cierra el modal sin realizar peticiones.
  - **Confirmar:** Invoca `ProductRepository.delete(product.id)`. Al responder con éxito, elimina el producto de la señal `products`, cierra el modal y muestra una notificación de éxito vía `NotificationService`. Si ocurre un error (API 404/400 o error del Mock), muestra alerta visual y mantiene el listado intacto.