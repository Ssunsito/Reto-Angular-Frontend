# Banco Pichincha — Gestión de Productos Financieros (Angular)

**Autor:** Santiago Pila

Aplicación frontend desarrollada en **Angular** bajo la metodología **Spec-Driven Development (SDD)**, cumpliendo el alcance completo **(F1–F6)** con maquetación 100% propia en SCSS puro, arquitectura SOLID y pruebas unitarias en **Jest**.

## Funcionalidades Implementadas

| Código | Funcionalidad | Ruta / Vista |
| :--- | :--- | :--- |
| **F1** | Listado de productos financieros (Diseño D1) con fallback de avatar por iniciales y tooltips CSS | `/products` |
| **F2** | Búsqueda reactiva en tiempo real por nombre, descripción o ID | `/products` |
| **F3** | Contador dinámico de resultados y selector de registros (`5`, `10`, `20`) | `/products` |
| **F4** | Creación de productos (Diseños D2 y D3) con validaciones síncronas, fecha de revisión automática (+1 año) y validación asíncrona de ID único | `/products/new` |
| **F5** | Menú contextual por fila (Diseño D3) y edición reutilizando el formulario D2 con campo `ID` deshabilitado y soporte de recarga directa | `/products/edit/:id` |
| **F6** | Eliminación de productos desde el menú contextual con modal de confirmación accesible (Diseño D4) | `/products` |

### Atributos de Calidad Adicionales
- **Rendimiento:** Angular Zoneless, `ChangeDetectionStrategy.OnPush`, Signals (`computed`) y rutas *lazy-loaded*.
- **Pantallas de precarga:** *Skeleton loader* animado en CSS puro durante la consulta inicial.
- **Responsive Design:** Adaptable a móvil, tablet y escritorio sin librerías externas de estilos ni componentes.
- **Manejo de excepciones:** Interceptores HTTP funcionales (`authorIdInterceptor`, `errorInterceptor` con manejo de `HTTP 206`, `400`, `401`, `404`, `503` y fallos de red) conectados a notificaciones visuales (`AlertBannerComponent`).

## Metodología Spec-Driven Development (SDD)

Cada etapa del proyecto fue especificada antes de escribir código y trazada mediante ramas y Pull Requests hacia `main`:

- `specs/00-architect-and-ui-tokens.md` — Arquitectura SOLID, rutas, tokens SCSS y brand header.
- `specs/01-api-contract.md` — Contratos HTTP, cabecera `authorId`, manejo de errores y estrategia Mock DIP.
- `specs/02-f1-f2-f3-product-list.md` — Criterios de aceptación para listado, búsqueda y paginación.
- `specs/03-f4-create-product.md` — Reglas de validación síncrona/asíncrona y formulario de registro.
- `specs/04-f5-edit-product.md` — Menú contextual y modo edición reutilizable.
- `specs/05-f6-delete-product.md` — Corrección de tooltips y flujo de eliminación con modal D4.

## Arquitectura y Principios SOLID

```text
src/app/
├── core/
│   ├── interceptors/       # authorId y manejo centralizado de errores HTTP
│   ├── mocks/              # Datos semilla para modo simulación
│   ├── models/             # Contratos: FinancialProduct, AppNotification
│   ├── repositories/       # Abstracción ProductRepository (DIP)
│   └── services/           # ProductApiService, ProductMockService, NotificationService
├── shared/
│   ├── components/         # Header, AlertBanner, TableSkeleton, ConfirmModal
│   ├── directives/         # ClickOutsideDirective
│   ├── pipes/              # BpDatePipe
│   ├── utils/               # Fechas locales y años bisiestos
│   └── validators/         # Validadores síncronos y asíncronos
└── features/
  └── products/
    ├── components/     # ProductSearchBar, ProductTable (dumb)
    ├── pages/          # ProductListPage, ProductFormPage (smart)
    └── products.routes.ts
```

### Configuración de Entorno (API Azure vs. Modo Simulación)

Debido a que el servicio remoto de Azure de 2023 puede responder con `HTTP 503 (Service Unavailable)`, el proyecto aplica el Principio de Inversión de Dependencias (DIP) para alternar entre el backend real y una implementación simulada con persistencia en localStorage desde `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  useMockApi: true, // Cambiar a false para consumir la API real vía proxy.conf.json
  apiBaseUrl: '/ipf-msa-productosfinancieros',
  authorId: '100200300',
  brandLogoUrl: '...',
};
```

# Instalación y Comandos

### Instalar dependencias
```console
npm install
```

### Ejecutar en desarrollo (incluye proxy.conf.json para evitar CORS contra Azure)
```console
npm start
```

### Ejecutar pruebas unitarias con Jest
```console
npm test
```

### Ejecutar pruebas unitarias con reporte de cobertura (umbral mínimo configurado: 70%)
```console
npm run test:cov
```

### Compilar para producción (Angular optimiza y minimiza el bundle)
```console
npm run build
```

# Decisiones Técnicas Destacadas
- **Fechas sin desfase horario (UTC-5)**: Se procesan cadenas YYYY-MM-DD en hora local (date.utils.ts y BpDatePipe) para evitar que new Date('2023-02-01T00:00:00.000+00:00') reste un día en Ecuador.

- Los artefactos de compilación, caché y cobertura (`dist/`, `.angular/` y `coverage/`) se excluyen del control de versiones; no deben incluirse como fuentes del proyecto.

- **Manejo de HTTP 206**: Dado que HttpClient interpreta 206 Partial Content como éxito, errorInterceptor lo detecta explícitamente, formatea los campos faltantes y notifica el error al usuario.

- **Respuesta texto plano en DELETE**: `ProductApiService.delete()` utiliza `responseType: 'text'` para procesar **"Product successfully removed"** sin fallos de parseo JSON.

- **Inconsistencias menores del enunciado**: Se documentaron en `specs/` las diferencias entre texto y mockups (Enviar en D2, Confirmar en D4, Fecha de reestructuración en D1/D3), priorizando fidelidad a los diseños visuales.

