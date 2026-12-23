// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  buildDir: process.env.PAWCARE_BUILD_DIR || '.nuxt',
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },

  // The portals read localStorage/window at load, so run as a client-side app (SPA).
  modules: ['@pinia/nuxt'],

  ssr: false,

  // The API client appends /api/v1. Override with NUXT_PUBLIC_API_BASE if needed.
  runtimeConfig: { public: { apiBase: 'https://vet-clinic-management-system.onrender.com' } },

  // Port 3000 is the PawCare API (see public/legacy/api-config.js), so serve the UI on 8080.
  devServer: { port: 8080 },

  // Set NUXT_APP_BASE_URL=/repo-name/ when hosting under a sub-path (e.g. GitHub Pages).
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width,initial-scale=1' },
        { name: 'theme-color', content: '#0f766e' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap',
        },
      ],
    },
  },

  // `npm run generate` writes one HTML file per portal route for static hosting.
  nitro: {
    prerender: {
      routes: ['/', '/client', '/doctor', '/front-desk', '/pharmacy', '/admin'],
    },
  },
})
