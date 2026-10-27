import { defineEventHandler, setResponseHeader } from 'h3'

export default defineEventHandler((event) => {
  const url = event.node.req.url || ''

  // 1. Static hashed assets (_nuxt/): aman di-cache lama karena nama filenya memiliki hash unik
  if (url.startsWith('/_nuxt/')) {
    setResponseHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
    return
  }

  // 2. Halaman Website & Dokumen HTML dinamis:
  // Paksa Cloudflare CDN dan browser untuk selalu meminta versi terbaru (tidak di-cache)
  setResponseHeader(event, 'Cache-Control', 'no-cache, no-store, must-revalidate')
  setResponseHeader(event, 'Pragma', 'no-cache')
  setResponseHeader(event, 'Expires', '0')
  setResponseHeader(event, 'Cloudflare-CDN-Cache-Control', 'no-cache, no-store, must-revalidate')
  setResponseHeader(event, 'CDN-Cache-Control', 'no-cache, no-store, must-revalidate')
})
