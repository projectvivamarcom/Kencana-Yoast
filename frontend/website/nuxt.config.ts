// https://nuxt.com/docs/api/configuration/nuxt-config
// Nuxt 3 config with MiCan Chatbot and Cloud AI Gateway (Groq Free Tier)
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  devServer: {
    host: '0.0.0.0',
    port: 3000
  },

  experimental: {
    appManifest: false
  },

  modules: [
    '@nuxtjs/tailwindcss'
  ],

  routeRules: {
    '/**': {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'Cloudflare-CDN-Cache-Control': 'no-cache, no-store, must-revalidate',
        'CDN-Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    },
    '/_nuxt/**': {
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    },
    ...(process.env.NODE_ENV === 'production' ? {} : {
      '/api/v1/**': { proxy: 'http://127.0.0.1:8080/api/v1/**' },
      '/uploads/**': { proxy: 'http://127.0.0.1:8080/uploads/**' },
      '/storage/**': { proxy: 'http://127.0.0.1:8080/storage/**' }
    }),
    '/about': { redirect: { to: '/perusahaan', statusCode: 301 } },
    '/branches': { redirect: { to: '/distributor-kencana', statusCode: 301 } },
    '/cabang': { redirect: { to: '/distributor-kencana', statusCode: 301 } },
    '/articles': { redirect: { to: '/berita', statusCode: 301 } },
    '/articles/**': { redirect: { to: '/berita/**', statusCode: 301 } },
    '/proyek': { redirect: { to: '/proyek-kencana', statusCode: 301 } },
    '/reset-password': { redirect: { to: '/password-reset', statusCode: 301 } },
    '/products': { redirect: { to: '/produk', statusCode: 301 } },
    '/products/**': { redirect: { to: '/produk/**', statusCode: 301 } },
    '/contact': { redirect: { to: '/', statusCode: 301 } },
    '/sni-bmt-tct': { redirect: { to: '/berita/cara-mengukur-ketebalan-baja-ringan-yang-benar', statusCode: 301 } },
    '/sni-bmt-tct/**': { redirect: { to: '/berita/cara-mengukur-ketebalan-baja-ringan-yang-benar', statusCode: 301 } },
    '/berita/sni-bmt-tct': { redirect: { to: '/berita/cara-mengukur-ketebalan-baja-ringan-yang-benar', statusCode: 301 } },
    '/berita/sni-bmt-tct/**': { redirect: { to: '/berita/cara-mengukur-ketebalan-baja-ringan-yang-benar', statusCode: 301 } },
    '/cara-mengukur-ketebalan-baja-ringan-yang-benar': { redirect: { to: '/berita/cara-mengukur-ketebalan-baja-ringan-yang-benar', statusCode: 301 } },
    '/cara-mengukur-ketebalan-baja-ringan-yang-benar/**': { redirect: { to: '/berita/cara-mengukur-ketebalan-baja-ringan-yang-benar', statusCode: 301 } }
  },

  runtimeConfig: {
    aiProvider: process.env.AI_PROVIDER || 'gemini', // 'groq' | 'gemini' | 'ollama'
    groqApiKey: process.env.GROQ_API_KEY || '',
    groqModel: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    groqVisionModel: process.env.GROQ_VISION_MODEL || 'llama-3.2-11b-vision-preview',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434',
    ollamaModel: process.env.OLLAMA_MODEL || 'llama3.2',
    ollamaApiKey: process.env.OLLAMA_API_KEY || '',
    qdrantUrl: process.env.QDRANT_URL || '',
    qdrantApiKey: process.env.QDRANT_API_KEY || '',
    qdrantCollection: process.env.QDRANT_COLLECTION || 'Chatbot-Mican-Kencana',
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '',
      chatbotName: 'MiCan',
      chatbotStatus: 'Online · Siap membantu Anda'
    }
  },

  css: [
    'leaflet/dist/leaflet.css',
    '~/assets/css/main.css'
  ],

  vite: {
    server: {
      allowedHosts: ['.kencanaindonesia.co.id', '.loca.lt', '.trycloudflare.com', 'localhost', '127.0.0.1']
    }
  },

  vue: {
    compilerOptions: {
      isCustomElement: (tag) => tag === 'model-viewer'
    }
  },

  app: {
    head: {
      title: 'Kencana Indonesia | Solusi Konstruksi Baja Ringan & Genteng Metal SNI',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        {
          name: 'description',
          content: 'Kencana adalah produsen terkemuka baja ringan, genteng metal, hollow plafon, dan spandek berstandar SNI di Indonesia. Kokoh, presisi, dan terpercaya.'
        },
        {
          name: 'facebook-domain-verification',
          content: '1pcce2hu9nmasebna1y7ki07s919z6'
        }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico?v=20261029' },
        { rel: 'shortcut icon', href: '/favicon.ico?v=20261029' },
        { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/favicon-48x48.png?v=20261029' },
        { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96x96.png?v=20261029' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/favicon-192x192.png?v=20261029' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png?v=20261029' },
        { rel: 'manifest', href: '/site.webmanifest?v=20261029' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/Figtree-Variable.woff2', crossorigin: '' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,300..900;1,300..900&display=swap'
        }
      ],
      script: [
        {
          src: 'https://www.googletagmanager.com/gtm.js?id=GTM-T2WBP736',
          async: true
        },
        {
          innerHTML: `window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('consent', 'default', {\n  ad_storage: 'granted',\n  analytics_storage: 'granted',\n  ad_user_data: 'granted',\n  ad_personalization: 'granted'\n});\ngtag('js', new Date());`,
          type: 'text/javascript'
        },
        {
          innerHTML: `!function(f,b,e,v,n,t,s)\n{if(f.fbq)return;n=f.fbq=function(){n.callMethod?\nn.callMethod.apply(n,arguments):n.queue.push(arguments)};\nif(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';\nn.queue=[];t=b.createElement(e);t.async=!0;\nt.src=v;s=b.getElementsByTagName(e)[0];\ns.parentNode.insertBefore(t,s)}(window, document,'script',\n'https://connect.facebook.net/en_US/fbevents.js');\nif(!window.__kencanaMetaPixelInitialized){\nwindow.__kencanaMetaPixelInitialized=true;\nwindow.__kencanaMetaPixelInitialPath=window.location.pathname+window.location.search;\nfbq('init','623854014991132');\nfbq('track','PageView');\n}`,
          type: 'text/javascript'
        }
      ]
    }
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.js'
  },

  // Fix cPanel: Hindari folder '_' yang sering gagal saat di-extract di cPanel File Manager
  nitro: {
    rollupConfig: {
      output: {
        chunkFileNames: 'chunks/nitro/[name].mjs',
        entryFileNames: 'index.mjs'
      }
    }
  }
})
