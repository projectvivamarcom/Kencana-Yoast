import { defineEventHandler, setResponseHeader } from 'h3'

export default defineEventHandler((event) => {
  const url = event.node.req.url || ''

  // 1. Static hashed assets (_nuxt/): aman di-cache lama karena nama filenya memiliki hash unik
  if (url.startsWith('/_nuxt/')) {
    setResponseHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
    return
  }

  // 2. Respons API selalu harus segar (jangan pernah disimpan)
  if (url.startsWith('/api/')) {
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return
  }

  // 3. Halaman HTML boleh disimpan, tetapi wajib divalidasi ulang sebelum dipakai.
  //    "no-store" lama membuat crawler dan cache CDN tidak pernah menyimpan halaman.
  //    Route /sitemap.xml menimpa header ini dengan cache 30 menit miliknya sendiri.
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, must-revalidate')
  setResponseHeader(event, 'Cloudflare-CDN-Cache-Control', 'no-cache')
  setResponseHeader(event, 'CDN-Cache-Control', 'no-cache')
})
