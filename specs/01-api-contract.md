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