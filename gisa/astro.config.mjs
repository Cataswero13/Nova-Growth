import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { listo, listaPendientes, negocio } from './src/datos.ts';

// El dominio sale de src/datos.ts. Si todavía no lo tienes, se usa la dirección
// que da el hosting al compilar (Vercel o Netlify).
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, URL: NETLIFY_URL } = process.env;
const dominio = listo(negocio.dominio)
  ? negocio.dominio
  : SITE_URL ||
    (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) ||
    NETLIFY_URL ||
    undefined;

/** Al compilar, recuerda en la terminal qué datos faltan. */
const avisarPendientes = {
  name: 'gisa-pendientes',
  hooks: {
    'astro:build:done': ({ logger }) => {
      for (const p of listaPendientes()) logger.warn(p);
      if (!dominio) logger.warn('Sin dominio no se generan el mapa del sitio ni la imagen para compartir.');
    },
  },
};

export default defineConfig({
  site: dominio,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  integrations: [
    // El sitemap necesita un dominio. El aviso de privacidad queda fuera mientras sea borrador.
    ...(dominio ? [sitemap({ filter: (url) => !url.includes('/aviso-de-privacidad/') })] : []),
    avisarPendientes,
  ],
  vite: { plugins: [tailwindcss()] },
});
