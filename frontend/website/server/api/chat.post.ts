import { defineEventHandler, readBody, createError } from 'h3'
import fs from 'node:fs'
import path from 'node:path'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

// ─────────────────────────────────────────────
// SYSTEM PROMPT DEFAULT (fallback jika file tidak ada)
// ─────────────────────────────────────────────
const DEFAULT_SYSTEM_PROMPT = `Anda adalah "MiCan" (Mitra Kencana), asisten virtual resmi PT Kencana Maju Bersama (KMB) – produsen baja ringan SNI sejak 1991.

ATURAN:
- Jawab singkat, padat, ramah dalam Bahasa Indonesia.
- Jangan bahas kompetitor. Jangan tampilkan JSON/kode/LaTeX.
- Untuk harga/proyek → Hallo KENCANA: [Hubungi Hallo KENCANA WhatsApp](https://wa.me/6281131158000)
- Untuk produk → [Katalog Resmi](/katalog)
- Untuk cabang/distributor/pembelian → [Cek Cabang](/branches) atau [Hubungi Hallo KENCANA WhatsApp](https://wa.me/6281131158000)
- Untuk hitung material → [Kalkulator](/kalkulator-kencana)
- OOT: "MiCan hanya membantu seputar produk KENCANA."
- Kompetitor: "MiCan hanya memberikan info produk KENCANA."

PRODUK UTAMA KENCANA:
- Reng Asimetris/Simetris: penampang topi ceper (~30mm), sayap bawah menjulur ke luar → BUKAN Kanal C
- Kanal C (C75/C100): penampang huruf C tegak tinggi (75/100mm), bibir menekuk ke dalam
- Hollow Plafon: pipa kotak tertutup (20x40 / 40x40 mm)
- Floordeck/Bondek (Ecodeck 1000): plat gelombang trapesium untuk lantai cor
- Atap Gelombang: KR-3, KR-5, KR-9, KR-10, KR-12, Ecotrim, Ecospan
- Genteng Metal: Rocky, Tora-Tora
- Pabrik: Mojokerto, Bogor (1997), Makassar (2002), Semarang (2010), Bandung (2020)`

// ─────────────────────────────────────────────
// Baca instruksi langsung dari file Instructions-Chatbot-Mican.md di server/data/
// Real-time on every request: saat file diedit dan disimpan (Ctrl+S), langsung terbaca otomatis!
// ─────────────────────────────────────────────
async function getSystemInstructions(): Promise<string> {
  const targetPath = path.resolve(process.cwd(), 'server/data/Instructions-Chatbot-Mican.md')

  try {
    if (fs.existsSync(targetPath)) {
      const content = fs.readFileSync(targetPath, 'utf-8')
      if (content && content.trim().length > 10) {
        console.log(`[MiCan] System instructions reloaded real-time dari: ${targetPath} (${content.length} chars)`)
        return content.trim()
      }
    }
  } catch (e: any) {
    console.warn(`[MiCan] Gagal membaca ${targetPath}:`, e?.message)
  }

  console.log('[MiCan] Menggunakan DEFAULT_SYSTEM_PROMPT')
  return DEFAULT_SYSTEM_PROMPT
}

// Pesan fallback saat semua AI offline
function getFriendlyErrorReply(): { reply: string; suggestions: string[] } {
  return {
    reply: `Mohon maaf, sistem AI MiCan sedang sibuk. Silakan langsung:\n- 💬 [Hubungi Hallo KENCANA via WhatsApp](https://wa.me/6281131158000)\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 📍 [Cek Lokasi Cabang](/branches)\n\n*Coba kirim ulang beberapa saat lagi.*`,
    suggestions: ['Hubungi Hallo KENCANA WhatsApp', 'Buka Katalog Resmi', 'Cek Lokasi Cabang']
  }
}

// ─────────────────────────────────────────────
// RAG: Qdrant — Hemat & Cepat
// Fetch hanya 15 doc, ambil top 1, potong 250 char
// ─────────────────────────────────────────────
async function fetchQdrantKnowledge(query: string, config: any): Promise<string> {
  const qdrantUrl = (config.qdrantUrl || '').replace(/\/$/, '')
  if (!qdrantUrl) return ''

  const collection = config.qdrantCollection || 'Chatbot-Mican-Kencana'
  const apiKey = config.qdrantApiKey || ''

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (apiKey) headers['api-key'] = apiKey

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3000) // timeout lebih ketat

    const response = await fetch(`${qdrantUrl}/collections/${collection}/points/scroll`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        limit: 15,          // ↓ dari 50 → 15
        with_payload: true,
        with_vector: false
      }),
      signal: controller.signal
    }).finally(() => clearTimeout(timeoutId))

    if (!response.ok) return ''

    const data = await response.json()
    const points = data.result?.points || []
    const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2)

    // Scoring sederhana
    const scored = points.map((p: any) => {
      const payload = p.payload || {}
      const fullText = ((payload.title || '') + ' ' + (payload.original_content || payload.content || '')).toLowerCase()
      let score = 0
      for (const word of queryWords) {
        if (fullText.includes(word)) score += 1
        if ((payload.title || '').toLowerCase().includes(word)) score += 3
      }
      return { p, score }
    })

    scored.sort((a: any, b: any) => b.score - a.score)
    // Ambil TOP 1 saja (hemat token)
    const topPoints = scored.filter((s: any) => s.score > 0).slice(0, 1).map((s: any) => s.p)

    if (topPoints.length === 0) return ''

    const payload = topPoints[0].payload || {}
    let text = payload.original_content || payload.content || payload.text || payload.post_content || payload.title || ''
    // Potong ke 250 char (↓ dari 500)
    if (typeof text === 'string' && text.length > 250) {
      text = text.slice(0, 250) + '...'
    }
    return `[${payload.title || 'Kencana'}]: ${text}`

  } catch (err: any) {
    console.warn('[MiCan RAG] Qdrant timeout/error:', err?.message)
    return ''
  }
}

// ─────────────────────────────────────────────
// MAIN HANDLER
// ─────────────────────────────────────────────
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event).catch(() => ({}))

  const messages: ChatMessage[] = body.messages || []
  let latestMessage = body.message || ''

  if (!latestMessage && messages.length > 0) {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')
    if (lastUserMsg) latestMessage = lastUserMsg.content
  }

  if (!latestMessage) {
    throw createError({ statusCode: 400, statusMessage: 'Pesan tidak boleh kosong.' })
  }

  const userImage = body.image || ''

  // ── RAG Qdrant (skip jika gambar generik)
  const isGenericImageQ = userImage && (latestMessage.length < 25 ||
    /produk apa|apa ini|gambar|foto ini/i.test(latestMessage))
  const retrievedContext = !isGenericImageQ
    ? await fetchQdrantKnowledge(latestMessage, config)
    : ''

  // ── Bangun System Prompt (kompak)
  const basePrompt = await getSystemInstructions()
  let activeSystemPrompt = basePrompt
  if (retrievedContext) {
    activeSystemPrompt += `\n\nInfo Kencana relevan:\n${retrievedContext}`
  }
  if (userImage) {
    activeSystemPrompt += `\n\nAnalisis foto: Bedakan Reng (topi ceper, sayap ke luar) vs Kanal C (C tegak, bibir ke dalam). Jawab sinkron dengan pertanyaan user.`
  }

  let aiReply = ''
  let usedProvider = ''
  let usedModel = ''

  // ── Format pesan user (teks atau teks+gambar)
  let lastUserContent: any = latestMessage
  if (userImage) {
    const visualHint = userImage
      ? `${latestMessage || 'Produk apa ini?'}\n[Analisa bentuk fisik penampang: Reng=topi ceper sayap luar, KanalC=C tegak bibir dalam, Hollow=pipa kotak, Floordeck=plat gelombang]`
      : latestMessage
    lastUserContent = [
      { type: 'text', text: visualHint },
      { type: 'image_url', image_url: { url: userImage } }
    ]
  }

  // ─────────────────────────────────────────────
  // PROVIDER 1: GOOGLE GEMINI
  // Multi-turn conversation + limit output 400 token
  // ─────────────────────────────────────────────
  if (!aiReply && config.geminiApiKey) {
    const geminiCandidates = [
      config.geminiModel || 'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3.6-flash'
    ]

    for (const geminiModel of geminiCandidates) {
      if (aiReply) break
      try {
        const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${config.geminiApiKey}`

        // Bangun multi-turn contents dari history (max 4 pesan terakhir, skip gambar lama)
        const geminiContents: any[] = []

        if (!userImage && messages.length > 1) {
          // Ambil 4 pesan sebelum pesan user terakhir, skip pesan bertipe gambar
          const prevMsgs = messages.slice(0, -1).slice(-4)
          for (const h of prevMsgs) {
            if (!h.content || typeof h.content !== 'string') continue
            // Gemini pakai role 'user' dan 'model'
            const geminiRole = h.role === 'assistant' ? 'model' : 'user'
            geminiContents.push({
              role: geminiRole,
              parts: [{ text: h.content.slice(0, 300) }] // potong tiap history agar hemat
            })
          }
        }

        // Tambahkan pesan user terbaru (bisa teks saja atau teks+gambar)
        const userParts: any[] = []
        if (userImage) {
          const match = userImage.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/)
          if (match) {
            userParts.push({ inline_data: { mime_type: match[1], data: match[2] } })
          }
        }
        const promptText = typeof lastUserContent === 'string'
          ? lastUserContent
          : (lastUserContent?.[0]?.text || latestMessage)
        userParts.push({ text: promptText })
        geminiContents.push({ role: 'user', parts: userParts })

        const geminiRes = await fetch(geminiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: activeSystemPrompt }] },
            contents: geminiContents,
            generationConfig: {
              maxOutputTokens: 700,
              temperature: 0.2,
              topP: 0.85
            }
          })
        })

        if (geminiRes.ok) {
          const gData = await geminiRes.json()
          const text = gData.candidates?.[0]?.content?.parts?.[0]?.text || ''
          if (text) {
            aiReply = text
            usedProvider = 'gemini'
            usedModel = geminiModel
            break
          }
        } else {
          const errText = await geminiRes.text()
          console.warn(`[MiCan] Gemini (${geminiModel}) ${geminiRes.status}:`, errText.slice(0, 200))
        }
      } catch (e: any) {
        console.warn(`[MiCan] Gemini (${geminiModel}) failed:`, e?.message)
      }
    }
  }

  // ─────────────────────────────────────────────
  // PROVIDER 2: GROQ (Dinonaktifkan — Sistem Murni Gemini)
  // ─────────────────────────────────────────────
  const rawGroqKey = (config.groqApiKey || '').trim()
  const groqKeys = (config.aiProvider === 'groq')
    ? rawGroqKey.split(',').map((k: string) => k.trim()).filter(Boolean)
    : []

  if (!aiReply && groqKeys.length > 0) {
    const candidateModels = userImage
      ? [config.groqVisionModel || 'llama-3.2-11b-vision-preview']
      : ['llama-3.3-70b-versatile', 'llama3-8b-8192']

    for (const currentGroqKey of groqKeys) {
      if (aiReply) break

      for (const groqModel of candidateModels) {
        if (aiReply) break
        try {
          const groqMessages: any[] = [
            { role: 'system', content: activeSystemPrompt }
          ]

          // Kirim max 2 pesan history saja (hemat token)
          if (messages.length > 0 && !userImage) {
            const prev = messages.slice(0, -1).slice(-2)
            for (const h of prev) {
              if (h.content && typeof h.content === 'string') {
                groqMessages.push({ role: h.role, content: h.content })
              }
            }
          }

          groqMessages.push({ role: 'user', content: lastUserContent })

          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${currentGroqKey}`
            },
            body: JSON.stringify({
              model: groqModel,
              messages: groqMessages,
              temperature: 0.2,
              max_tokens: 350   // ← Batasi output token
            })
          })

          if (response.ok) {
            const data = await response.json()
            const replyText = data.choices?.[0]?.message?.content || ''
            if (replyText) {
              aiReply = replyText
              usedProvider = 'groq'
              usedModel = groqModel
              break
            }
          } else if (response.status === 429) {
            console.warn(`[MiCan] Groq rate limit (429) on ${groqModel}`)
          } else {
            const errText = await response.text()
            console.error(`[MiCan] Groq error (${response.status}) ${groqModel}:`, errText.slice(0, 200))
          }
        } catch (err: any) {
          console.warn(`[MiCan] Groq failed ${groqModel}:`, err?.message)
        }
      }
    }
  }

  // ── Sukses
  if (aiReply) {
    return {
      success: true,
      provider: usedProvider,
      model: usedModel,
      reply: aiReply,
      suggestions: generateSuggestions(aiReply, latestMessage)
    }
  }

  // ── Fallback statis (gambar tanpa AI)
  if (userImage) {
    return {
      success: true,
      provider: 'kencana-guide',
      model: 'static-v1',
      reply: `Untuk identifikasi produk secara akurat, silakan konsultasikan foto Anda langsung ke tim ahli kami:\n\n👉 [Hubungi Hallo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\nAtau lihat referensi bentuk produk di:\n👉 [Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Hubungi Hallo KENCANA WhatsApp', 'Lihat Katalog', 'Cek Cabang']
    }
  }

  // ── Semua provider gagal
  const fallback = getFriendlyErrorReply()
  return {
    success: true,
    provider: 'system-notice',
    model: 'kencana-notice',
    reply: fallback.reply,
    suggestions: fallback.suggestions
  }
})

function generateSuggestions(reply: string, query: string): string[] {
  const lower = (reply + ' ' + query).toLowerCase()
  if (lower.includes('distributor') || lower.includes('cabang')) {
    return ['Tampilkan Katalog', 'Hubungi Hallo KENCANA WhatsApp', 'Keunggulan KENCANA']
  }
  if (lower.includes('katalog') || lower.includes('produk')) {
    return ['Cek Distributor', 'Hubungi Hallo KENCANA WhatsApp', 'Produsen Kencana']
  }
  if (lower.includes('harg') || lower.includes('beli') || lower.includes('pesan')) {
    return ['Hubungi Hallo KENCANA WhatsApp', 'Cek Distributor', 'Tampilkan Katalog']
  }
  if (lower.includes('hitung') || lower.includes('kalkulator') || lower.includes('kebutuhan')) {
    return ['Buka Kalkulator', 'Tampilkan Katalog', 'Hubungi Hallo KENCANA WhatsApp']
  }
  return ['Tampilkan Katalog', 'Cek Distributor', 'Hubungi Hallo KENCANA WhatsApp']
}
