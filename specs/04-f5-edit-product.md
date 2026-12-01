# SPEC-04: Menú Contextual y Edición de Producto (F5)

## 1. Alcance Semi-Senior
- Incluido: Menú contextual tipo dropdown en cada fila de la tabla (Diseño D3) con la opción **"Editar"**, navegación a `/products/edit/:id` y reutilización del formulario D2 con campo `ID` deshabilitado y validaciones de F4.
- Excluido explícitamente: Opción "Eliminar" y modal D4 (F6 corresponde únicamente al perfil Senior).

## 2. Menú Contextual Dropdown (Diseño D3)
- Columna de acciones al extremo derecho de cada fila con botón de 3 puntos verticales (`⋮`), implementado en CSS/Angular puro.
- Solo puede existir un menú abierto simultáneamente (`openMenuProductId`).
- Cierre automático al hacer clic fuera mediante `ClickOutsideDirective` o al presionar la tecla `Escape`.
- **Prevención de recorte visual:** En la última fila (cuando hay más de un producto), el menú se despliega hacia arriba para no quedar recortado por el contenedor `overflow-x: auto` de la tabla.

## 3. Ruta y Estrategia de Carga (`/products/edit/:id`)
- Al hacer clic en "Editar", navegar a `/products/edit/:id` pasando el producto en `router` navigation `state` para apertura inmediata sin petición redundante.
- **Fallback de recarga / enlace directo:** Si el usuario recarga el navegador (F5) o ingresa directamente a `/products/edit/:id` sin `state`, consultar `ProductRepository.getAll()` y localizar el producto por `id`.
- Si el `id` no existe, mostrar error visual mediante `NotificationService` y redirigir a `/products`.

## 4. Comportamiento del Formulario Reutilizado (Principio OCP)
- **Campo `id`:** Deshabilitado (`disabled`), sin ejecutar el validador asíncrono `/verification`, y enviado en el body de `PUT /bp/products` mediante `form.getRawValue()`.
- **Normalización de fechas:** Convertir `date_release` y `date_revision` (ISO con timestamp) a `YYYY-MM-DD` usando `toDateInputValue()`.
- **Validaciones F4 en edición:** Se mantienen idénticas. Si un producto precargado posee una `date_release` anterior a hoy (como los registros semilla de 2023–2025), marcar los controles inválidos como `touched` tras precargar para que el usuario vea de inmediato el estado de error y actualice la fecha antes de enviar.
- **Botón "Reiniciar":** Limpia los campos editables (`name`, `description`, `logo`, `date_release`, `date_revision`) conservando intacto y deshabilitado el valor del `id`.
- **Actualización:** Invoca `ProductRepository.update(payload)`. En éxito, notifica mediante `NotificationService` y redirige a `/products`. En API real, `errorInterceptor` gestiona `HTTP 401 (You must be the owner)`; en modo Mock, el componente captura y muestra cualquier error local.