const staticAssetCache = 'public, max-age=2592000'
const uploadCache = 'public, max-age=31536000, immutable'

export default defineNuxtConfig({

  compatibilityDate: '2026-05-12',
  css: ['~/assets/css/fonts.css', '~/assets/css/main.css', '~/assets/css/rtl.css'],
  modules: ['@nuxtjs/tailwindcss'],

  // main.css carries the @tailwind directives + design tokens
  tailwindcss: {
    cssPath: false
  },

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      script: [
        // lets CSS pre-hide hero entrance elements only when JS will animate them
        { innerHTML: "document.documentElement.classList.add('js')" }
      ],
      meta: [
        { name: 'theme-color', content: '#12100E' }
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico' }
      ]
    }
  },

  routeRules: {
    '/images/**': { headers: { 'cache-control': staticAssetCache } },
    '/noise.png': { headers: { 'cache-control': staticAssetCache } },
    '/wall.png': { headers: { 'cache-control': staticAssetCache } },
    '/favicon.ico': { headers: { 'cache-control': 'public, max-age=604800' } },
    '/uploads/**': { headers: { 'cache-control': uploadCache } }
  },

  vite: {
    optimizeDeps: {
      include: ['gsap', 'gsap/ScrollTrigger']
    },
    server: {
      watch: {
        usePolling: true,
        interval: 300
      }
    }
  },
  runtimeConfig: {
    adminLogin: '',
    adminPassword: '',
    adminSessionSecret: '',
    resendApiKey: '',
    resendFromEmail: '',
    contactToEmail: '',
    public: {
      // NUXT_PUBLIC_SITE_URL — canonical, Open Graph and sitemap origin
      siteUrl: '',
      // NUXT_PUBLIC_GA_ID — optional Google Analytics measurement id
      gaId: '',
      // NUXT_PUBLIC_PLAUSIBLE_DOMAIN — optional Plausible domain
      plausibleDomain: ''
    }
  },
  nitro: {
    externals: {
      external: ['sharp']
    }
  }
})
