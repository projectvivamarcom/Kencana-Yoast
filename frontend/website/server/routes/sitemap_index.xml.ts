import { defineEventHandler, setHeader } from 'h3'

export default defineEventHandler((event) => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>https://kencanaindonesia.co.id/sitemap.xml</loc>\n  </sitemap>\n</sitemapindex>`
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600')
  return xml
})
