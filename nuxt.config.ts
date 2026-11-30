export default defineNuxtConfig({

  compatibilityDate: '2026-05-12',
  css: ['~/assets/css/main.css', '~/assets/css/rtl.css'],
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
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@300;400;500;600;700&display=swap'
        }
      ]
    }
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
    contactToEmail: ''
  }
})
