# WinkCard · Tarjeta de lealtad digital para cafeterías (MVP)

App web, en español y pensada primero para celular, que reemplaza la tarjeta de sellos de papel.

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · desplegable en Vercel.

> Esta app vive en la carpeta `fidelidad/` y es independiente de la landing de la raíz del repositorio.
> Todos los comandos de este README se ejecutan **dentro de `fidelidad/`**.

---

## Qué hace

| Rol | Cómo entra | Qué puede hacer |
| --- | --- | --- |
| **Dueño** | Correo y contraseña (`/registro`, `/entrar`) | Crear su negocio (nombre, logo, color, sellos y recompensa), ver el panel, administrar baristas, descargar el QR, exportar clientes |
| **Barista** | PIN en `/b/[slug-del-negocio]` | Solo escanear tarjetas, dar **+1 sello** y **canjear** |
| **Cliente** | Sin contraseña | Escanea el QR del local, llena nombre / WhatsApp / cumpleaños y recibe su tarjeta en `/t/[id]` |

**Flujos principales**

- `/n/[slug]`: página pública del negocio (a donde lleva el QR impreso). Si el teléfono ya tiene tarjeta (cookie), redirige directo a ella. Si alguien se registra con un WhatsApp ya existente, recupera su tarjeta.
- `/t/[id]`: tarjeta con logo, sellos (ej. 3 de 8), recompensa y un QR propio + código corto de 6 letras. Se actualiza sola cada 8 s: el cliente ve aparecer el sello.
- `/barista`: escáner con la cámara del navegador (BarcodeDetector nativo o jsQR). Muestra al cliente y los botones **+1 sello** / **Canjear** (con doble toque de confirmación). También permite teclear el código corto.
- Regla: **máximo 1 sello por tarjeta cada 60 minutos** (se valida en la base de datos con bloqueo de fila).
- Cada sello y canje se guarda con fecha, hora y empleado (`stamps`, `redemptions`).

**Panel del dueño (`/panel`)**

- Clientes totales, nuevos de la semana (últimos 7 días), visitas de la semana y canjes del mes.
- Visitas por día de la semana y por hora (últimos 90 días, en la zona horaria del negocio). *Visita = sello registrado.*
- Top 20 de clientes por visitas y actividad reciente (quién dio cada sello).
- **En riesgo** (`/panel/riesgo`): clientes sin visita en 15–29 días y 30+ días, con botón que abre `wa.me` con un mensaje prellenado y editable (plantilla con `{nombre}`, `{negocio}`, `{sellos}`, `{faltan}`, `{recompensa}`).
- **Clientes** (`/panel/clientes`): búsqueda, cumpleaños del mes y **Exportar CSV** (UTF-8 con BOM para Excel).
- **Equipo**: alta de baristas con PIN propio, cambiar PIN, pausar o eliminar (el historial conserva el nombre).
- **QR**: descarga en PNG (1600 px) y SVG, y un cartel listo para imprimir.

---

## Seguridad (resumen)

- **Row Level Security en todas las tablas.** El dueño solo lee/edita lo de su negocio. El rol anónimo no puede leer ninguna tabla.
- Lo público y lo del barista pasa por **funciones SQL `SECURITY DEFINER`** que exponen solo lo necesario:
  `get_public_business`, `register_customer`, `get_card`, `staff_login`, `staff_lookup_card`, `staff_add_stamp`, `staff_redeem`…
- **Baristas sin cuenta de Auth:** el PIN se guarda cifrado (bcrypt). Al entrar reciben un token aleatorio (se guarda solo su hash en `staff_sessions`) en una cookie `httpOnly` que dura 14 h. Tras 5 PIN incorrectos el acceso del negocio se bloquea 10 minutos. Pausar a un empleado o cambiar su PIN cierra sus sesiones.
- El id de la tarjeta (`/t/...`) es aleatorio de 144 bits; la tarjeta solo muestra el nombre de pila.
- **No se usa la `service_role key`** en ningún lado: la app solo necesita la clave pública.

Modelo de datos (migración en `supabase/migrations/`):

```
businesses ─┬─ staff ── staff_sessions
            ├─ customers ── cards ─┬─ stamps       (fecha, hora, staff_id, staff_name)
            │                      └─ redemptions  (fecha, hora, staff_id, staff_name, recompensa)
            └─ storage: logos/<business_id>/…
```

---

## 1. Correrlo en tu computadora

Requisitos: **Node.js 20+** y **Docker** (para Supabase local).

```bash
cd fidelidad
npm install
npx supabase start          # levanta Postgres, Auth, Storage y la API en Docker
npx supabase db reset       # aplica la migración y carga los datos de prueba
cp .env.example .env.local  # y pega los valores que imprimió "supabase start":
                            #   API URL         -> NEXT_PUBLIC_SUPABASE_URL
                            #   Publishable key -> NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Abre http://localhost:3000.

### Datos de prueba (`supabase/seed.sql`)

| Qué | Dato |
| --- | --- |
| Dueño | `demo@cafe.mx` / `cafe1234` |
| Página del negocio | http://localhost:3000/n/cafe-demo |
| Baristas | http://localhost:3000/b/cafe-demo · PIN **1234** (Ana), **5678** (Luis), **2468** (Sofía) |
| Tarjeta 7 de 8 (lista para +1) | http://localhost:3000/t/demo-maria-7-de-8 · código `MARIA7` |
| Tarjeta completa (lista para canjear) | http://localhost:3000/t/demo-jorge-completa · código `JORGE8` |
| Además | 80 clientes con ~10 semanas de visitas, incluidos clientes "en riesgo" |

**Probar el escáner en tu computadora:** la cámara funciona en `localhost`. Para probar con tu celular en la misma red necesitas HTTPS (los navegadores bloquean la cámara en `http://` que no sea localhost). Lo más fácil es probarlo ya desplegado en Vercel, o usar `npx next dev --experimental-https`.

---

## 2. Desplegarlo (Supabase + Vercel)

### a) Supabase (base de datos)

1. Crea un proyecto en https://supabase.com (región cercana a tus clientes, ej. `us-east-1`).
2. Aplica la migración, con **una** de estas opciones:
   - **CLI (recomendado):**
     ```bash
     npx supabase login
     npx supabase link --project-ref <tu-project-ref>
     npx supabase db push
     ```
   - **SQL Editor:** copia y ejecuta el contenido de `supabase/migrations/20261202000000_esquema_inicial.sql`.
3. (Opcional) Datos de demostración: ejecuta `supabase/seed.sql` en el SQL Editor **una sola vez**. Crea el usuario `demo@cafe.mx` — no lo cargues en tu proyecto de producción real.
4. **Authentication → URL Configuration:**
   - *Site URL:* `https://tu-app.vercel.app` (o tu dominio).
   - *Redirect URLs:* agrega `https://tu-app.vercel.app/auth/confirm`.
5. **Authentication → Providers → Email:** deja "Confirm email" activado (recomendado). El correo de confirmación lleva a `/auth/confirm` y de ahí a configurar el negocio.
   El correo integrado de Supabase tiene un límite bajo de envíos por hora: para producción configura un SMTP propio (Resend, SendGrid, etc.) en *Authentication → Emails → SMTP Settings*.
6. Copia de *Project Settings → API*: **Project URL** y **Publishable key** (o la *anon key*).

### b) Vercel (la app)

1. https://vercel.com → **Add New → Project** → elige este repositorio.
2. **Root Directory: `fidelidad`** (importante: la raíz del repo es otra app).
3. Framework: Next.js (se detecta solo).
4. Variables de entorno:

   | Variable | Valor |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL de Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (o anon key) |
   | `NEXT_PUBLIC_SITE_URL` | `https://tu-app.vercel.app` o tu dominio final (se usa en los QR) |

5. **Deploy.** Cada push a la rama principal se publica solo.

> ⚠️ Define `NEXT_PUBLIC_SITE_URL` con el dominio definitivo **antes** de imprimir QR: el QR apunta a `NEXT_PUBLIC_SITE_URL/n/<slug>`.

---

## 3. Estructura

```
fidelidad/
  supabase/
    migrations/…_esquema_inicial.sql  ← tablas, RLS, funciones, bucket de logos
    seed.sql                          ← datos de prueba
    config.jsonc                      ← configuración de Supabase local
  src/
    proxy.ts                          ← refresca la sesión del dueño (Next 16: antes "middleware")
    app/
      page.tsx                        ← portada
      (auth)/                         ← registro, entrar, recuperar y nueva contraseña
      auth/confirm/route.ts           ← enlaces de correo de Supabase
      bienvenida/                     ← alta del negocio
      n/[slug]/                       ← registro del cliente (destino del QR)
      t/[id]/                         ← tarjeta del cliente
      b/[slug]/                       ← PIN del barista
      barista/                        ← escáner + acciones (+1 sello, canjear)
      panel/                          ← resumen, en riesgo, clientes (+CSV), equipo, QR, ajustes
      api/wallet/[provider]/[id]/     ← punto de entrada para Wallet (hoy responde 501)
    components/                       ← tarjeta de sellos, QR, gráficas, formularios
    lib/
      supabase/                       ← clientes de servidor, navegador y proxy
      integrations/
        messaging/                    ← wa.me hoy; API de WhatsApp después
        wallet/                       ← Apple Wallet y Google Wallet (stubs)
```

### Agregar después Apple Wallet, Google Wallet o la API de WhatsApp

Ver `src/lib/integrations/README.md`. Resumen:

- **Wallet:** implementa `createPass()` en `wallet/apple.ts` o `wallet/google.ts` y haz que `isEnabled()` devuelva `true` cuando existan sus credenciales. La tarjeta mostrará el botón sola y `/api/wallet/<proveedor>/<id>` servirá el pase. El código de barras del pase debe ser la URL de la tarjeta, para que el barista lo escanee igual.
- **WhatsApp API:** implementa `send()` en `messaging/whatsapp-cloud.ts` y elígelo en `messaging/index.ts`. La lista "en riesgo" ya arma los mensajes con `fillTemplate()`.

---

## 4. Comandos

| Comando | Para qué |
| --- | --- |
| `npm run dev` | Desarrollo en http://localhost:3000 |
| `npm run build` | Compilar para producción |
| `npm run lint` | Revisar el código |
| `npx supabase start` / `stop` | Encender/apagar Supabase local |
| `npx supabase db reset` | Recrear la base local con migraciones + datos de prueba |
| `npx supabase migration new <nombre>` | Crear una nueva migración |

## 5. Limitaciones conocidas del MVP

- Un negocio por cuenta de dueño (`businesses.owner_id` es único). Para cadenas con sucursales, quitar esa restricción y agregar un selector de negocio.
- El registro de clientes es público (como una tarjeta de papel): no hay verificación del número de WhatsApp. Quien conozca el WhatsApp de un cliente puede abrir su tarjeta, pero no puede darse sellos.
- El bloqueo por PIN incorrecto es por negocio: alguien insistiendo con PIN falsos puede bloquear el acceso de baristas 10 minutos.
- Las gráficas cuentan como visita cada sello (si alguien solo canjea sin recibir sello, esa visita no se cuenta).
- Si cambias el número de sellos de la recompensa, las tarjetas existentes se ajustan a la nueva meta.
