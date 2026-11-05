import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/admin/',
  plugins: [
    vue({
      template: {
        transformAssetUrls: {
          includeAbsolute: false
        },
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('model-')
        }
      }
    }),
    {
      name: 'dev-assets-rewrite',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && (req.url.startsWith('/assets/') || req.url.startsWith('/images/') || req.url.startsWith('/fonts/'))) {
            res.writeHead(302, { Location: '/admin' + req.url });
            res.end();
            return;
          }
          next()
        })
      }
    }
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 5173,
    host: '0.0.0.0',
    allowedHosts: ['.kencanaindonesia.co.id', '.loca.lt', '.trycloudflare.com', 'localhost', '127.0.0.1'],
    proxy: {
      '/api-laravel': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-laravel/, '')
      },
      '/uploads': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('proxyRes', (proxyRes) => {
            proxyRes.headers['access-control-allow-origin'] = '*'
          })
        }
      },
      '/storage': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('proxyRes', (proxyRes) => {
            proxyRes.headers['access-control-allow-origin'] = '*'
          })
        }
      },
      '/api-seo': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-seo/, '')
      }
    }
  }
})
