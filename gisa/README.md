# GISA Agente de Seguros · Sitio web

Sitio de una página para que el visitante pida su cotización por WhatsApp. Es estático: funciona en cualquier hosting, sin base de datos.

**Hecho con:** Astro 7 y Tailwind CSS 4.

## 1. Cambiar datos y textos

Los datos de contacto, los seguros, las preguntas del cotizador, las preguntas frecuentes, las aseguradoras y los testimonios están en un solo archivo: **`src/datos.ts`**.

- Lo que empieza con `[PENDIENTE` no se muestra en el sitio (salvo en el borrador del aviso de privacidad). Reemplaza el texto completo, con todo y corchetes, y aparece solo.
- El teléfono y el WhatsApp se escriben una sola vez. Los enlaces se forman con ese mismo número, así que siempre coinciden con lo que se ve.
- Las secciones de aseguradoras y testimonios aparecen cuando agregas el primer elemento a su lista.
- Los colores están como variables CSS en `src/styles/global.css`.
- El aviso de privacidad está en `src/pages/aviso-de-privacidad.astro`. Cuando esté aprobado, quita el recuadro de "Borrador" y `indexar={false}`; en `astro.config.mjs`, quita el filtro del `sitemap`.

### Poner el logo original

1. Guarda el archivo en la carpeta `public`, por ejemplo `public/logo.svg` (mejor en SVG, o PNG con fondo transparente).
2. En `src/datos.ts` escribe `logo: '/logo.svg'`.

## 2. Verlo en tu computadora

1. Instala **Node.js** (versión LTS, 22.23.4 o más nueva) desde https://nodejs.org.
2. Abre la **Terminal** (Mac) o **PowerShell** (Windows) dentro de la carpeta `gisa`.
3. La primera vez escribe: `npm install`
4. Después: `npm run dev`
5. Abre http://localhost:4321

Los cambios se ven al guardar. Para detenerlo: `Ctrl + C`.

## 3. Publicarlo

**Antes de publicar**, escribe tu dominio en `src/datos.ts` (`dominio: 'https://www.tudominio.com.mx'`). Con él se generan el mapa del sitio para Google y la imagen que aparece al compartir el enlace.

**Opción A. Vercel o Netlify (se actualiza solo con cada cambio en GitHub)**
1. Crea un proyecto nuevo y elige este repositorio.
2. En *Root Directory* (Vercel) o *Base directory* (Netlify) escribe `gisa`. Lo demás se detecta solo.
3. Publica y conecta tu dominio desde la configuración del proyecto.

**Opción B. Hosting tradicional (cPanel, Hostinger, GoDaddy y similares)**
1. En la carpeta `gisa` escribe `npm install` y luego `npm run build`.
2. Sube **el contenido** de la carpeta `dist` a `public_html`. El sitio debe quedar en la raíz del dominio, no en una subcarpeta.

Al compilar, la terminal muestra la lista de datos pendientes.

## 4. Imágenes

- `src/assets/recepcion.jpg`: recorte del muro con el logo para la portada.
- `public/compartir.jpg`: imagen de 1200 × 630 que aparece al compartir el enlace.
- `src/assets/fonts`: Archivo y Atkinson Hyperlegible Next, reducidas a los caracteres que usa el español. Ambas tienen licencia abierta (SIL OFL 1.1).
