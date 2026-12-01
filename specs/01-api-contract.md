# SPEC-01: Contrato de API y Manejo de Excepciones

## 1. Configuración
- **Base Path (vía proxy local):** `/ipf-msa-productosfinancieros`
- **Header obligatorio:** `authorId` (constante por entorno) en `GET`, `POST` y `PUT /bp/products`. No requerido en `/bp/products/verification`.

## 2. Contrato `FinancialProduct`
| Campo | Tipo | Notas |
| :--- | :--- | :--- |
| `id` | `string` | 3–10 caracteres, único |
| `name` | `string` | 5–100 caracteres |
| `description` | `string` | 10–200 caracteres |
| `logo` | `string` | URL de imagen |
| `date_release` | `string` | Request: `YYYY-MM-DD`. Response GET: ISO con timestamp |
| `date_revision` | `string` | Request: `YYYY-MM-DD`. Exactamente +1 año sobre `date_release` |

## 3. Manejo de Excepciones y Respuestas Anómalas
- **HTTP 206 (Partial Content):** Angular `HttpClient` lo recibe como respuesta exitosa (`HttpResponse`), NO como error. El `errorInterceptor` debe interceptar `status === 206`, extraer los mensajes por campo (ej. `{ name: "no debe ser nulo" }`), notificar visualmente y lanzar un error controlado.
- **HTTP 400:** Header `authorId` ausente o petición mal formada -> Mostrar alerta visual.
- **HTTP 401 (`PUT`):** `You must be the owner` -> Mostrar alerta visual de permisos.
- **Status 0 / 5xx:** Fallo de red o servidor -> Mostrar alerta visual con opción de reintento.
- `DELETE /bp/products?id={id}` -> Requiere header `authorId`.
  - **HTTP 200:** Retorna texto plano `"Product successfully removed"` (usar `responseType: 'text'` en `HttpClient` para evitar error de parseo JSON).
  - **HTTP 400:** Header `authorId` ausente.
  - **HTTP 404:** `Not product found with that id`.

## 4. Modo Simulación Local (`ProductMockService`)
Dado que el entorno remoto de Azure puede responder con `HTTP 503 (Service Unavailable)`, la aplicación soporta un repositorio simulado activable mediante `environment.useMockApi`:
- **`useMockApi: true`:** Inyecta `ProductMockService` como implementación de `ProductRepository` (principio DIP).
- **`useMockApi: false`:** Inyecta `ProductApiService` apuntando al endpoint real de Azure.
- **Comportamiento del Mock:**
  - Precarga 12 productos financieros realistas (incluyendo el ejemplo `trj-crd` del contrato) para validar paginación `5 / 10 / 20`.
  - Persiste operaciones `POST` y `PUT` en `localStorage` bajo la clave `bp_mock_products`.
  - Simula verificación real en `verifyId(id)` devolviendo `true` si el ID ya existe.
  - Aplica una latencia configurable (`MOCK_API_DELAY = 500ms`) para visualizar pantallas de precarga (*skeletons*).