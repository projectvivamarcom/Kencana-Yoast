import { defineEventHandler } from 'h3'

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const provider = (config.aiProvider || 'groq').toLowerCase()
  const ollamaBaseUrl = (config.ollamaBaseUrl || 'http://127.0.0.1:11434').replace(/\/$/, '')
  const ollamaModel = config.ollamaModel || 'llama3.2'
  const ollamaApiKey = config.ollamaApiKey || ''

  if (provider === 'ollama') {
    try {
      const headers: Record<string, string> = {}
      if (ollamaApiKey) {
        headers['Authorization'] = `Bearer ${ollamaApiKey}`
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 4000)

      const res = await fetch(`${ollamaBaseUrl}/api/tags`, {
        headers,
        signal: controller.signal
      }).finally(() => clearTimeout(timeoutId))

      if (res.ok) {
        const data = await res.json()
        const models = (data.models || []).map((m: any) => m.name || m.model)
        return {
          status: 'online',
          provider: 'ollama',
          url: ollamaBaseUrl,
          activeModel: ollamaModel,
          availableModels: models,
          isOnline: true
        }
      }
    } catch {
      // Ollama unreachable
    }

    return {
      status: 'fallback_ready',
      provider: 'ollama',
      url: ollamaBaseUrl,
      activeModel: ollamaModel,
      isOnline: false,
      message: 'Ollama server offline. Smart Knowledge Engine Kencana aktif sebagai cadangan.'
    }
  }

  if (provider === 'groq') {
    return {
      status: config.groqApiKey ? 'online' : 'unconfigured',
      provider: 'groq',
      activeModel: config.groqModel || 'llama-3.3-70b-versatile',
      isOnline: !!config.groqApiKey
    }
  }

  return {
    status: 'fallback_ready',
    provider: 'fallback',
    activeModel: 'kencana-knowledge-engine',
    isOnline: true
  }
})

