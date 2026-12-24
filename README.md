# Nova Growth · Landing page

Landing de conversión para Nova Growth: su único objetivo es que el visitante agende un diagnóstico gratis de 30 minutos por WhatsApp.

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Framer Motion. El fondo animado es un canvas propio, sin librerías.

---

## 1. Editar textos y datos (sin tocar el diseño)

Todo está en **`src/content.ts`**: textos, servicios, FAQ, contacto, precios, portafolio, reel y analítica.
Busca `[` dentro del archivo para encontrar lo que falta completar.

| Qué | Dónde |
| --- | --- |
| Capturas del portafolio | `public/portafolio/` → ruta en `portfolio.items[].image` |
| Tu reel (MP4 vertical) | `public/video/reel.mp4` → `reel.src = "/video/reel.mp4"` |
| Meta Pixel / GA4 | `analytics.metaPixelId` y `analytics.ga4Id` (se activan solos) |
| Logos en SVG | `public/brand/` (versión clara y oscura) |

## 2. Verla en tu computadora

1. Instala **Node.js** (versión LTS) desde https://nodejs.org.
2. Descarga este proyecto (en GitHub: botón verde **Code → Download ZIP**) y descomprímelo.
3. Abre la **Terminal** (Mac) o **PowerShell** (Windows) dentro de la carpeta del proyecto.
4. Escribe, una sola vez: `npm install`
5. Luego: `npm run dev`
6. Abre en tu navegador: http://localhost:3000

Cada vez que guardes un cambio en `src/content.ts`, la página se actualiza sola. Para detenerla: `Ctrl + C`.

## 3. Publicarla gratis en Vercel con tu dominio

1. Entra a https://vercel.com y crea una cuenta con tu GitHub.
2. **Add New → Project**, elige el repositorio `nova-growth` y pulsa **Deploy** (no hay que cambiar nada).
3. En 1–2 minutos tendrás una dirección como `nova-growth.vercel.app`.
4. Dominio propio: en el proyecto, **Settings → Domains → Add**, escribe `tudominio.com` y copia los registros DNS que te indica Vercel en el panel de tu proveedor de dominio (GoDaddy, Namecheap, Hostinger, etc.).
5. Cambia `site.url` en `src/content.ts` por tu dominio final y vuelve a publicar (cada cambio que subas a GitHub se publica solo).

## 4. Rastreo de anuncios

- Los parámetros `utm_source`, `utm_medium`, `utm_campaign` y `utm_content` de la URL se guardan y se agregan al mensaje de WhatsApp, por ejemplo: `Vengo de: facebook / paid / campaña lanzamiento`.
- Usa en tus anuncios URLs como: `https://tudominio.com/?utm_source=facebook&utm_medium=paid&utm_campaign=diagnostico`
- Eventos: clic a WhatsApp → Meta `Contact` / GA4 `click_whatsapp`; formulario o calculadora → Meta `Lead` / GA4 `generate_lead`.

## 5. Estructura

```
src/
  content.ts              ← todos los textos y datos
  app/                    ← páginas, SEO (sitemap, robots, imagen para compartir, íconos)
  components/sections/    ← una sección por archivo
  components/widgets/     ← partes interactivas que se cargan al acercarse (más velocidad)
  components/mockups/     ← sitios de ejemplo hechos con código
  lib/                    ← WhatsApp, UTM y analítica
```

Comandos: `npm run dev` (desarrollo) · `npm run build` (compilar) · `npm run lint` (revisar código).

---

## App de fidelización para cafeterías

La carpeta **`fidelidad/`** contiene un proyecto independiente (tarjeta de sellos digital con Supabase). Instrucciones en [`fidelidad/README.md`](fidelidad/README.md). En Vercel se despliega como un proyecto aparte con *Root Directory* = `fidelidad`.

## Club La Chiquita (lealtad y pedidos para La Chiquita Coffee)

La carpeta **`club-la-chiquita/`** es otro proyecto independiente: tarjeta de sellos digital, pedidos sin fila, vista de barra y panel de la dueña, con la identidad de La Chiquita Coffee. Instrucciones paso a paso en [`club-la-chiquita/README.md`](club-la-chiquita/README.md). En Vercel se despliega como proyecto aparte con *Root Directory* = `club-la-chiquita`.

## GISA Agente de Seguros

La carpeta **`gisa/`** es otro proyecto independiente: sitio web estático (Astro + Tailwind CSS) de una agencia de seguros en Tlalpan, con cotizador guiado que termina en WhatsApp. Instrucciones en [`gisa/README.md`](gisa/README.md). En Vercel se despliega como proyecto aparte con *Root Directory* = `gisa`.
