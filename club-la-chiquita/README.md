# Club La Chiquita

La app de lealtad y pedidos de **La Chiquita Coffee**. Reemplaza la tarjeta de sellos de papel por una tarjeta digital que vive en el celular del cliente, y le da a la cafetería una barra para sellar en un toque y un panel para entender su negocio.

Son tres apps en una:

| Para quién | Dirección | Qué hace |
| --- | --- | --- |
| **Cliente** (celular) | `/la-chiquita` | Su tarjeta de sellos, su código para sellar, pedir sin fila, niveles, avisos, regalar una tarjeta e invitar amigos. Se instala como app. |
| **Barista** (tableta en la barra) | `/la-chiquita/barra` | Escanear o buscar al cliente, sumar el sello, canjear premios, la cola de pedidos y cobrar tarjetas de regalo. Entra con PIN. |
| **Dueña** (laptop o celular) | `/la-chiquita/panel` | Números del mes, gráficas, recomendaciones, avisos a clientes, lista de clientes, configuración y el cartel QR del mostrador. Entra con PIN. |

---

## 1. Probarla en tu computadora (2 minutos, sin cuentas)

1. Instala **Node.js** (versión LTS) desde https://nodejs.org.
2. Abre la **Terminal** (Mac) o **PowerShell** (Windows) dentro de la carpeta `club-la-chiquita`.
3. Escribe, una sola vez: `npm install`
4. Luego: `npm run dev`
5. Abre http://localhost:3000

Sin configurar nada, la app arranca en **modo demo**: 40 clientes de ejemplo, historial de visitas, pedidos en curso y tarjetas de regalo. En la pantalla de bienvenida hay tres atajos: **Cliente: Sofía**, **Barra** y **Panel del dueño**.

| Demo | Dato |
| --- | --- |
| PIN de la barra | `1234` (Ana) · `5678` (Luis) |
| PIN de la dueña | `4321` |
| Cliente de ejemplo | Sofía, WhatsApp 55 1234 5678 (lleva 5 de 10 sellos) |
| Tarjeta de regalo | `LC-DEMO-2026` ($200) |

**Para ver el tiempo real:** abre la app de Sofía en una ventana y la barra en otra. Busca "Sofía" en la barra y toca **Sumar sello**: el sello cae en su tarjeta al instante, con sonido y vibración.

**Códigos por WhatsApp en la demo:** no se manda nada; el código aparece en pantalla y en la terminal.

**Reiniciar la demo:** en el panel, botón **Reiniciar demo** (solo existe en modo demo).

---

## 2. Base de datos real con Supabase (gratis)

1. Crea una cuenta en https://supabase.com y luego **New project**. Región sugerida: *East US (North Virginia)*. Guarda la contraseña que te pide.
2. En el proyecto, ve a **SQL Editor → New query**, copia y pega **todo** el contenido de `supabase/migrations/20261220000000_club.sql` y pulsa **Run**. Esto crea las tablas con sus reglas de seguridad (nadie puede leerlas desde fuera de la app).
3. Ve a **Project Settings → API Keys** y copia:
   - *Project URL* → `NEXT_PUBLIC_SUPABASE_URL`
   - *Publishable key* (empieza con `sb_publishable_`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - *Secret key* (empieza con `sb_secret_`) → `SUPABASE_SECRET_KEY` — **nunca la compartas**.
4. En **Realtime → Settings**, si ves la opción de permitir solo canales privados, déjala **apagada** (la app usa canales públicos con un nombre firmado e imposible de adivinar, que solo dicen "algo cambió", nunca datos personales).
5. En la carpeta del proyecto, copia `.env.example` como `.env.local` y llena esas tres claves y `SESSION_SECRET` (el archivo explica cómo generar una).
6. Carga los datos:
   - Para presentar con datos de ejemplo: `npm run seed`
   - Para abrir al público, sin datos de ejemplo: pon `PIN_DUENA` y `PIN_BARISTA` (4 dígitos) en `.env.local` y corre `npm run seed -- --limpio`
7. `npm run dev` otra vez. Ya está usando Supabase.

---

## 3. Publicarla gratis en Vercel

1. Entra a https://vercel.com con tu cuenta de GitHub.
2. **Add New → Project** y elige el repositorio `nova-growth`.
3. En **Root Directory** escribe `club-la-chiquita` (importante: este proyecto vive en esa carpeta).
4. Abre **Environment Variables** y pega las mismas variables de tu `.env.local`. Agrega `NEXT_PUBLIC_SITE_URL` con la dirección final (por ejemplo `https://club.lachiquita.mx`).
5. Pulsa **Deploy**. En 1–2 minutos tendrás algo como `club-la-chiquita.vercel.app`.
6. Dominio propio: **Settings → Domains → Add**, escribe `club.tudominio.com` y copia los registros DNS que te indica Vercel en tu proveedor de dominio.

> Para una demo pública en Vercel usa Supabase con `NEXT_PUBLIC_MODO_DEMO=1` (deja ver los atajos y el botón de reinicio). El modo demo sin Supabase guarda todo en memoria y está pensado solo para tu computadora.

**El día de la apertura:** entra al panel → **Cartel QR** → imprime el cartel en tamaño carta y ponlo junto a la caja. En la tableta de la barra abre `/la-chiquita/barra` y, en el navegador, "Agregar a pantalla de inicio".

---

## 4. WhatsApp

Por defecto (`WHATSAPP_PROVEEDOR=consola`) los mensajes se imprimen en la terminal: sirve para probar sin pagar nada. Para enviarlos de verdad:

- **Meta (recomendado):** en Meta Business Manager crea una app de WhatsApp, registra el número de la cafetería y aprueba dos plantillas: `codigo_acceso` (categoría *Autenticación*) y `aviso_club` (con dos variables: título y mensaje). Pon `WHATSAPP_PROVEEDOR=meta`, `WHATSAPP_TOKEN` y `WHATSAPP_PHONE_NUMBER_ID`.
- **Twilio:** `WHATSAPP_PROVEEDOR=twilio` con `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` y `TWILIO_WHATSAPP_FROM`.

---

## 5. Dónde se cambia cada cosa (sin tocar el diseño)

La mayoría se cambia desde el **panel → Configuración** (reglas, premios, niveles, menú, precios, horarios, sellos dobles, logo y colores). Lo que queda en archivos:

| Qué | Archivo |
| --- | --- |
| Valores iniciales del negocio (menú, precios, horarios, premios, niveles) | `src/config/la-chiquita.ts` |
| Textos de WhatsApp y plantillas de avisos | `src/config/textos.ts` |
| Colores extraídos de la tarjeta física | `src/config/paleta-extraida.json` (se regenera con `npm run paleta`) |
| Logotipo e íconos | `public/brand/`, `public/icons/` (se regeneran con `npm run marca`) |
| Aviso de privacidad | `src/app/[negocio]/(publico)/privacidad/page.tsx` |

Busca `[MARCADOR` en esos archivos para encontrar lo que falta confirmar.

### Lista de [MARCADOR] por completar

- [ ] **Logo oficial** en vector (SVG o AI). Hoy se usa un logotipo recreado a partir de la foto de la tarjeta (`public/brand/`); puedes subir el oficial desde el panel → Configuración → Marca.
- [ ] **Menú real y precios** (`src/config/la-chiquita.ts` o desde el panel).
- [ ] **Horarios reales**.
- [ ] **WhatsApp Business** de la cafetería (`whatsappNegocio`) y credenciales de Meta o Twilio.
- [ ] **Ciudad y dirección** de la cafetería.
- [ ] **Qué es el "Premio sorpresa"** (hoy dice "Un detalle de la casa que elige tu barista").
- [ ] **Aviso de privacidad:** razón social, correo de privacidad y fecha. Que lo revise un abogado.
- [ ] **Pago en línea** de tarjetas de regalo (hoy está simulado): conectar Mercado Pago, Stripe o Clip en `comprarRegalo` (`src/lib/club.ts`).
- [ ] **Apple Wallet / Google Wallet:** certificados de Apple Developer y cuenta de emisor de Google (`src/lib/wallet/`). Los botones ya existen.
- [ ] **Bebida de temporada** real (hoy: Frappé de cajeta).

---

## 6. Cómo funciona por dentro (para quien programe)

- **Stack:** Next.js 16 (App Router, Server Actions) · TypeScript · Tailwind CSS 4 · Framer Motion · Supabase (Postgres + Realtime).
- **Datos:** `src/lib/datos/` tiene una interfaz `Almacen` con dos implementaciones: memoria (demo) y Supabase. Todo el acceso pasa por el servidor con la clave secreta; las tablas tienen RLS activado y ninguna política, así que la clave pública no lee nada.
- **Multi-negocio:** cada tabla lleva `negocio_id` y cada URL empieza con el *slug* (`/la-chiquita/...`). Otra cafetería = otra fila en `negocios` con su propia configuración y colores.
- **Regla de 1 sello por día:** se valida en el servidor y además la base la garantiza con un índice único `(miembro_id, dia)`. Aunque dos baristas toquen al mismo tiempo, solo entra uno.
- **Acceso sin contraseña:** código de 6 dígitos por WhatsApp (guardado con hash, 10 minutos, 5 intentos) o enlace mágico. Las sesiones son cookies firmadas (HMAC) y `httpOnly`. Barra y panel entran con PIN (scrypt, con límite de intentos).
- **QR del cliente:** cambia cada 60 segundos y va firmado; una captura de pantalla deja de servir en minutos. Si la cámara falla, el cliente dicta su código de 6 letras.
- **Tiempo real:** al sumar un sello o cambiar un pedido, el servidor avisa por un canal con nombre firmado (Supabase Realtime, o SSE en la demo) y la pantalla se actualiza sola.
- **Premios:** salen de contar sellos; cada premio tiene una clave única (`tarjeta:3:cafe-gratis`), así nunca se entrega dos veces.

Comandos: `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm run seed`.

```
src/
  config/        ← negocio, textos y paleta (lo que se edita)
  app/[negocio]/
    (publico)/   ← bienvenida, unirme, entrar, privacidad, regalo
    (app)/       ← app del cliente (inicio, código, pedir, avisos, club…)
    barra/       ← vista del barista
    panel/       ← panel de la dueña
  components/    ← tarjeta, marca, barra, panel, cliente, ui
  lib/           ← reglas del club, sesiones, seguridad, WhatsApp, tiempo real, datos
supabase/migrations/  ← esquema de la base de datos
scripts/         ← paleta, logotipo y carga de datos
```
