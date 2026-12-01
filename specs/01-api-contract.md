# SPEC-01: Contrato de API y Manejo de Excepciones

## 1. Configuración Base
- **Base URL:** `https://tribu-ti-staffing-desarrollo-afangwbmcrhucqfh.z01.azurefd.net/ipf-msa-productosfinancieros`
- **Header obligatorio:** `authorId: <id-unico-constante>` inyectado globalmente por `authorIdInterceptor` en peticiones a `/bp/products`.

## 2. Modelo de Datos (`FinancialProduct`)
| Propiedad | Tipo TS | Formato / Regla |
| :--- | :--- | :--- |
| `id` | `string` | Único, 3-10 caracteres |
| `name` | `string` | 5-100 caracteres |
| `description` | `string` | 10-200 caracteres |
| `logo` | `string` | URL de imagen válida |
| `date_release` | `string` | ISO `YYYY-MM-DD` (en GET llega con timestamp, normalizar al editar) |
| `date_revision` | `string` | ISO `YYYY-MM-DD` (+1 año exacto desde `date_release`) |

## 3. Endpoints (Alcance Semi-Senior)
- `GET /bp/products` -> Retorna `FinancialProduct[]`.
- `POST /bp/products` -> Crea producto. Body: `FinancialProduct`.
- `PUT /bp/products` -> Actualiza producto existente. Body: `FinancialProduct`.
- `GET /bp/products/verification?id={id}` -> Retorna `boolean` (`true` = ya existe -> inválido).

## 4. Criterios de Aceptación de Errores
- **HTTP 400:** Mostrar alerta visual indicando fallo de cabecera o solicitud inválida.
- **HTTP 206:** Parsear objeto de errores por campo retornado por el backend y notificar al usuario.
- **HTTP 401 (PUT):** Notificar que el producto pertenece a otro `authorId`.
- **Error de red / CORS (status 0):** Mostrar banner de error con botón "Reintentar".