# GISA Agente de Seguros · Sitio web

Sitio de una página para que el visitante pida su cotización por WhatsApp. Es estático: funciona en cualquier hosting, sin base de datos.

**Hecho con:** Astro 7 y Tailwind CSS 4.

## 1. Cambiar datos y textos

Los datos de contacto, los seguros, las preguntas del cotizador, las preguntas frecuentes, las aseguradoras y las reseñas están en un solo archivo: **`src/datos.ts`**.

- Lo que empieza con `[PENDIENTE` no se muestra en el sitio (salvo en el borrador del aviso de privacidad). Reemplaza el texto completo, con todo y corchetes, y aparece solo.
- El teléfono y el WhatsApp se escriben una sola vez. Los enlaces se forman con ese mismo número, así que siempre coinciden con lo que se ve.
- La sección de aseguradoras aparece cuando agregas el primer elemento a su lista.
- **Redes sociales:** sus iconos salen al final de la página. Facebook ya está; para agregar Instagram o TikTok, quita las dos diagonales de su renglón en la lista `redes` y pega el enlace.
- **Reseñas:** el formulario del sitio las manda a tu WhatsApp; no se publican solas. Para publicar una, cópiala tal cual en la lista `resenas`, solo si la persona dio permiso. Con la primera, el título de la sección cambia a "Lo que dicen nuestros clientes". Debajo del formulario hay un enlace a Google Maps: mientras no pongas `resenasGoogle`, busca el negocio por nombre y dirección.
- **Preguntas frecuentes:** agrega las que quieras a la lista. `preguntasALaVista` dice cuántas se ven al abrir la página; el resto aparece con el botón o al buscar.
- Los colores están como variables CSS en `src/styles/global.css`.
- El aviso de privacidad está en `src/pages/aviso-de-privacidad.astro`. Cuando esté aprobado, quita el recuadro de "Borrador" y `indexar={false}`; en `astro.config.mjs`, quita el filtro del `sitemap`.

### El logo

El logo se redibujó en vectores a partir de la foto de la recepción, porque no había un archivo original:

- `public/logo.svg`: completo, para fondo oscuro.
- `public/logo-oscuro.svg`: completo, en un solo color, para fondo claro (papelería, documentos).
- `public/logo-corto.svg`: sin la línea "Agente de Seguros", para tamaños chicos.

Si consigues el original, guárdalo en `public` y cambia los nombres en `logo` y `logoCorto` de `src/datos.ts`.

## 2. Verlo en tu computadora

1. Instala **Node.js** (versión LTS, 22.23.4 o más nueva) desde https://nodejs.org.
2. Abre la **Terminal** (Mac) o **PowerShell** (Windows) dentro de la carpeta `gisa`.
3. La primera vez escribe: `npm install`
4. Después: `npm run dev`
5. Abre http://localhost:4321

Los cambios se ven al guardar. Para detenerlo: `Ctrl + C`.

## 3. Publicarlo

**Ya está publicado en Vercel:** https://gisa-seguros.vercel.app (proyecto `gisa-seguros`, carpeta `gisa`).

- Se actualiza solo con cada cambio que se guarda en GitHub en la rama de publicación, que hoy es `claude/ecstatic-dirac-6a2ykc`. No borres esa rama. Para usar otra, cámbiala en Vercel: *Settings > Environments > Production*.
- Las demás ramas no se compilan en este proyecto, porque no todas tienen la carpeta `gisa`.

**Para usar tu propio dominio**
1. En Vercel abre el proyecto y entra a *Settings > Domains*. Agrega el dominio y copia en tu proveedor los datos que te indique.
2. Escríbelo en `src/datos.ts` (`dominio: 'https://www.tudominio.com.mx'`). Con él se forman el mapa del sitio para Google y la imagen que aparece al compartir el enlace. Mientras tanto se usa la dirección de Vercel.

**Si prefieres otro hosting**

Para cPanel, Hostinger, GoDaddy y similares:

1. En la carpeta `gisa` escribe `npm install` y luego `npm run build`.
2. Sube **el contenido** de la carpeta `dist` a `public_html`. El sitio debe quedar en la raíz del dominio, no en una subcarpeta.

Al compilar, la terminal muestra la lista de datos pendientes.

## 4. El recorrido y las imágenes

La recepción es una recreación en 3D basada en la foto que compartió GISA; no es una fotografía de la oficina. Al deslizar, la página muestra una secuencia de imágenes que hace avanzar la cámara.

- `public/recorrido/h` y `public/recorrido/v`: la secuencia, para pantallas horizontales y verticales.
- `src/assets/recepcion`: las imágenes fijas de cada parada, las figuras del cotizador y las de "Nosotros" y "Contacto".
- `src/components/Recorrido.astro` y `src/lib/recorrido.ts`: los textos y el movimiento.
- `herramientas/recepcion`: los archivos con los que se hizo la escena, por si hay que cambiar el logo o una figura. No se publican.
- `public/compartir.jpg`: imagen de 1200 × 630 que aparece al compartir el enlace.
- `src/assets/fonts`: letra Mona Sans, reducida a los caracteres del español. Tiene licencia abierta (SIL OFL 1.1).

Si el visitante pidió menos movimiento o ahorro de datos en su equipo, se usan solo las imágenes fijas.
