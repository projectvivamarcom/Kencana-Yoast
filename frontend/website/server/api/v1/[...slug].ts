import { defineEventHandler, proxyRequest } from 'h3'

export default defineEventHandler(async (event) => {
  const isDev = process.env.NODE_ENV !== 'production'
  const backendHost = process.env.BACKEND_INTERNAL_URL || (isDev ? 'http://127.0.0.1:8080' : 'https://kencanaindonesia.co.id')
  const target = `${backendHost}${event.node.req.url}`
  return proxyRequest(event, target)
})
