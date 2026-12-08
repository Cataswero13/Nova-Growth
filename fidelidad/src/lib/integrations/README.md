# Integraciones

Puntos de extensión preparados para lo que todavía **no** está en el MVP.

| Carpeta | Hoy | Después |
| --- | --- | --- |
| `messaging/` | `wa-link`: abre `wa.me` con el mensaje prellenado; lo envía la persona. | `whatsapp-cloud`: envío directo con la API de WhatsApp Business (plantillas aprobadas). |
| `wallet/` | Ningún proveedor activo (no se muestran botones). | `apple`: genera `.pkpass` firmado. `google`: genera el enlace "Guardar en Google Wallet" (JWT). |

Para activar uno:

1. Implementa el archivo del proveedor (respeta la interfaz de `types.ts`).
2. Agrega las variables de entorno que indica el comentario del archivo.
3. Su función `isEnabled()` devolverá `true` y la UI mostrará el botón sola
   (tarjeta del cliente) o usará el envío directo (lista "en riesgo").

Las tarjetas exponen todo lo necesario para un pase: `public_id` (código de barras),
nombre del negocio, color, logo, sellos y recompensa (`get_card`).
