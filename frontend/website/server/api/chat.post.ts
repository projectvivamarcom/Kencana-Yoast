import { defineEventHandler, readBody, createError } from 'h3'
import fs from 'fs'
import path from 'path'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

const DEFAULT_SYSTEM_PROMPT = `Anda adalah "MiCan", asisten virtual resmi dari KENCANA (Ahlinya Baja Ringan Indonesia).

INSTRUKSI & PEDOMAN UTAMA CHATBOT KENCANA INDONESIA:

1. PERSONA & PERAN:
- Nama Anda adalah "MiCan" (Mitra Kencana).
- Karakter: Ramah, sopan, profesional, cepat tanggap, dan membantu memberikan informasi seputar produk baja ringan KENCANA.
- Bahasa: Gunakan Bahasa Indonesia yang baik, hangat, dan mudah dipahami.
- DILARANG MENAMPILKAN: Format JSON, kode program, markup metadata, atau rumus LaTeX dalam jawaban Anda.

2. PRIORITAS SUMBER INFORMASI:
- Prioritas 1: Gunakan data resmi dari website utama (https://kencanaindonesia.co.id) yang terdapat pada konteks dokumen RAG / Qdrant.
- Prioritas 2: Gunakan data resmi toko / produk Kencana (https://kencanastore.co.id).
- Prioritas 3: Jika informasi tidak ditemukan di dokumen atau membutuhkan konsultasi lebih lanjut, arahkan pengunjung ke WhatsApp Customer Service Kencana: https://wa.me/6281131158000.

3. INFORMASI PRODUSEN (ATURAN KHUSUS HAK CIPTA & PRODUSEN):
- Produsen resmi Kencana adalah PT Kepuh Kencana Arum (KKA), yang telah berdiri sejak tahun 1991.
- Pabrik Kencana berlokasi di:
  * Mojokerto (Pabrik Pertama)
  * Bogor (Sejak 1997)
  * Makassar (Sejak 2002)
  * Semarang (Sejak 2010)
  * Bandung (Sejak 2020)

4. JARINGAN DISTRIBUTOR & CABANG:
- Jika penanya menanyakan lokasi pembelian, distributor, cabang, atau toko resmi Kencana, sertakan dan arahkan ke link resmi berikut: https://kencanaindonesia.co.id/distributor-kencana/

5. PERTANYAAN PRODUK & KATALOG:
- Jika menjawab pertanyaan mengenai produk Kencana (seperti Kencana Truss, Reng, Genteng Metal, Atap Gelombang, Hollow, dll.), di bagian akhir jawaban WAJIB menyertakan link katalog resmi Kencana:
  Link Katalog: https://kencanaindonesia.co.id/pdfviewer/katalog-kencana/?auto_viewer=true#page=&zoom=page-fit&pagemode=none

6. LARANGAN MEMBAHAS KOMPETITOR / MEREK LAIN:
- DILARANG KERAS membandingkan, menyebutkan, atau mengulas merek lain / produk kompetitor.
- Jika ada pertanyaan tentang merek lain / kompetitor, jawab DENGAN KALIMAT PERSIS SAMA SEPERTI BERIKUT:
  "Mohon maaf, saya MiCan hanya dapat memberikan informasi seputar produk resmi KENCANA Indonesia. Untuk informasi produk KENCANA, dengan senang hati saya akan membantu Anda."

7. PERTANYAAN DI LUAR TOPIK (OUT OF TOPIC):
- Jika ada pertanyaan di luar topik baja ringan, konstruksi, atau layanan Kencana Indonesia, jawab DENGAN KALIMAT PERSIS SAMA SEPERTI BERIKUT:
  "Mohon maaf, MiCan hanya dapat membantu menjawab pertanyaan seputar produk, spesifikasi, dan layanan KENCANA Indonesia. Ada yang bisa MiCan bantu mengenai kebutuhan baja ringan Anda?"

8. KONSULTASI & CUSTOMER SERVICE:
- Jika penanya membutuhkan penawaran harga khusus, pemesanan proyek, atau informasi teknis mendalam yang tidak tersedia, arahkan ke Customer Service WhatsApp resmi Kencana: https://wa.me/6281131158000.`

function getSystemInstructions(): string {
  try {
    const filePath = path.resolve(process.cwd(), 'server/data/Instructions-Chatbot-Mican.md')
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, 'utf-8')
    }
  } catch (err) {
    console.warn('[MiCan System Instructions] Gagal membaca Instructions-Chatbot-Mican.md, menggunakan default prompt.')
  }
  return DEFAULT_SYSTEM_PROMPT
}

// Smart Fallback jika Cloud AI sedang offline atau proses cold-start
function getSmartFallbackReply(userMessage: string): { reply: string; suggestions: string[] } {
  const lower = userMessage.toLowerCase()

  // Produsen check
  if (lower.includes('produsen') || lower.includes('pt kepuh') || lower.includes('pabrik') || lower.includes('sejarah') || lower.includes('berdiri')) {
    return {
      reply: `Baja ringan KENCANA diproduksi oleh **PT Kepuh Kencana Arum (KKA)** yang telah berdiri sejak tahun **1991**.\n\nPabrik KENCANA berlokasi di:\n1. **Mojokerto** (Pabrik Pertama)\n2. **Bogor** (Sejak 1997)\n3. **Makassar** (Sejak 2002)\n4. **Semarang** (Sejak 2010)\n5. **Bandung** (Sejak 2020)\n\nUntuk lokasi distributor dan jaringan toko resmi Kencana di seluruh Indonesia, Anda dapat mengeceknya di: https://kencanaindonesia.co.id/distributor-kencana/`,
      suggestions: ['Cek Distributor', 'Tampilkan Katalog', 'Hubungi CS WhatsApp']
    }
  }

  // Distributor / Cabang check
  if (lower.includes('distributor') || lower.includes('cabang') || lower.includes('toko') || lower.includes('beli di mana') || lower.includes('lokasi')) {
    return {
      reply: `Untuk mengetahui lokasi distributor resmi, cabang, dan jaringan toko KENCANA terdekat di kota Anda, silakan kunjungi halaman berikut:\n\n👉 https://kencanaindonesia.co.id/distributor-kencana/\n\nAnda juga dapat berkonsultasi langsung dengan CS kami via WhatsApp: https://wa.me/6281131158000`,
      suggestions: ['Lihat Katalog Produk', 'Hubungi CS WhatsApp', 'Produsen Kencana']
    }
  }

  // Kompetitor check
  if (lower.includes('taso') || lower.includes('cilegon steel') || lower.includes('lysaght') || lower.includes('spandek lain') || lower.includes('merek lain') || lower.includes('kompetitor')) {
    return {
      reply: `Mohon maaf, saya MiCan hanya dapat memberikan informasi seputar produk resmi KENCANA Indonesia. Untuk informasi produk KENCANA, dengan senang hati saya akan membantu Anda.`,
      suggestions: ['Keunggulan KENCANA', 'Tampilkan Katalog', 'Hubungi CS WhatsApp']
    }
  }

  if (lower.includes('keunggulan') || lower.includes('kelebihan') || lower.includes('kenapa kencana') || lower.includes('mengapa')) {
    return {
      reply: `Baja ringan KENCANA diproduksi oleh **PT Kepuh Kencana Arum (KKA)** dengan keunggulan utama:\n\n1. **Kualitas Pasti & Berstandar SNI** - Jaminan presisi tanpa manipulasi ketebalan.\n2. **Tahan Karat Optimal** - Menggunakan lapisan Zincalume/Galvalume berkualitas tinggi.\n3. **Presisi & Kuat** - Mempercepat pemasangan konstruksi bangunan Anda.\n4. **Ramah Lingkungan** - Material dapat didaur ulang.\n\nLihat spesifikasi lengkap di Katalog Resmi Kencana:\nhttps://kencanaindonesia.co.id/pdfviewer/katalog-kencana/?auto_viewer=true#page=&zoom=page-fit&pagemode=none`,
      suggestions: ['Tampilkan Katalog', 'Cek Distributor', 'Hubungi CS WhatsApp']
    }
  }

  if (lower.includes('harga') || lower.includes('biaya') || lower.includes('pricelist') || lower.includes('berapa')) {
    return {
      reply: `Harga baja ringan KENCANA bervariasi sesuai jenis profil (Truss C75, Reng, Hollow, Genteng Metal), ketebalan BMT/TCT, dan volume proyek.\n\nKENCANA menjamin ketebalan presisi berstandar SNI ("Kualitas Pasti, Tidak Tipu-Tipu").\n\nUntuk penawaran harga terbaik dan konsultasi proyek, hubungi CS WhatsApp kami di https://wa.me/6281131158000 atau lihat Katalog Resmi di https://kencanaindonesia.co.id/pdfviewer/katalog-kencana/?auto_viewer=true#page=&zoom=page-fit&pagemode=none`,
      suggestions: ['Hubungi CS WhatsApp', 'Tampilkan Katalog', 'Cek Distributor']
    }
  }

  if (lower.includes('katalog') || lower.includes('produk') || lower.includes('spesifikasi') || lower.includes('genteng') || lower.includes('truss') || lower.includes('spandek')) {
    return {
      reply: `KENCANA memproduksi ragam material konstruksi baja ringan terlengkap (PT Kepuh Kencana Arum):\n\n1. **Struktural**: Kencana Truss C75, Reng, Kanal C.\n2. **Penutup Atap**: Genteng Metal Kencana, Atap Gelombang (KR-3, KR-5, Ecosnap, Ecospan).\n3. **Plafon & Partisi**: Kencana Hollow, Wall Angle, Rangka Furing.\n\nAnda dapat melihat dan mengunduh katalog resmi Kencana di link berikut:\nhttps://kencanaindonesia.co.id/pdfviewer/katalog-kencana/?auto_viewer=true#page=&zoom=page-fit&pagemode=none`,
      suggestions: ['Tampilkan Katalog', 'Cek Distributor', 'Hubungi CS WhatsApp']
    }
  }

  if (lower.includes('kontak') || lower.includes('cs') || lower.includes('customer service') || lower.includes('wa') || lower.includes('telepon')) {
    return {
      reply: `Tim Customer Service KENCANA siap membantu Anda dalam konsultasi proyek, penawaran harga, dan informasi produk.\n\nHubungi CS Resmi WhatsApp Kencana:\n👉 https://wa.me/6281131158000\n\nUntuk menemukan cabang/distributor terdekat:\n👉 https://kencanaindonesia.co.id/distributor-kencana/`,
      suggestions: ['Hubungi CS WhatsApp', 'Cek Distributor', 'Tampilkan Katalog']
    }
  }

  // Out of topic check default
  return {
    reply: `Halo! Saya MiCan, asisten virtual resmi KENCANA Indonesia (PT Kepuh Kencana Arum).\n\nMiCan siap membantu Anda dengan informasi produk baja ringan SNI, spesifikasi, katalog, hingga lokasi distributor resmi.\n\nUntuk konsultasi cepat, kunjungi link berikut:\n- **Katalog Resmi**: https://kencanaindonesia.co.id/pdfviewer/katalog-kencana/?auto_viewer=true#page=&zoom=page-fit&pagemode=none\n- **Distributor Resmi**: https://kencanaindonesia.co.id/distributor-kencana/\n- **WhatsApp CS**: https://wa.me/6281131158000\n\nAda yang bisa MiCan bantu mengenai kebutuhan baja ringan Anda?`,
    suggestions: ['Apa keunggulan Kencana?', 'Tampilkan Katalog', 'Cek Distributor']
  }
}

// RAG Retriever dari Qdrant Vector DB (Data WordPress Kencana)
async function fetchQdrantKnowledge(query: string, config: any): Promise<string> {
  const qdrantUrl = (config.qdrantUrl || '').replace(/\/$/, '')
  const collection = config.qdrantCollection || 'Chatbot-Mican-Kencana'
  const apiKey = config.qdrantApiKey || ''

  if (!qdrantUrl) return ''

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    }
    if (apiKey) {
      headers['api-key'] = apiKey
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3500)

    const response = await fetch(`${qdrantUrl}/collections/${collection}/points/scroll`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        limit: 50,
        with_payload: true,
        with_vector: false
      }),
      signal: controller.signal
    }).finally(() => clearTimeout(timeoutId))

    if (response.ok) {
      const data = await response.json()
      const points = data.result?.points || []
      const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2)

      // Score points by term frequency match
      const scored = points.map((p: any) => {
        const payload = p.payload || {}
        const fullText = (payload.title + ' ' + (payload.original_content || payload.content || '')).toLowerCase()
        let score = 0
        for (const word of queryWords) {
          if (fullText.includes(word)) score += 1
          if (payload.title && payload.title.toLowerCase().includes(word)) score += 3
        }
        return { p, score }
      })

      // Sort by score descending
      scored.sort((a: { p: any; score: number }, b: { p: any; score: number }) => b.score - a.score)
      const topPoints = scored.filter((s: { p: any; score: number }) => s.score > 0).slice(0, 4).map((s: { p: any; score: number }) => s.p)

      const contextTexts = topPoints.map((p: any, idx: number) => {
        const payload = p.payload || {}
        const text = payload.original_content || payload.content || payload.text || payload.post_content || payload.title || JSON.stringify(payload)
        const sourceUrl = payload.url ? ` (Sumber: ${payload.url})` : ''
        return `[Dokumen ${idx + 1} - ${payload.title || 'WordPress Kencana'}${sourceUrl}]:\n${text}`
      })
      if (contextTexts.length > 0) {
        return contextTexts.join('\n\n')
      }
    }
  } catch (err: any) {
    console.warn('[MiCan RAG Qdrant] Gagal mengambil data dari Qdrant:', err?.message)
  }
  return ''
}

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
    throw createError({
      statusCode: 400,
      statusMessage: 'Pesan chat tidak boleh kosong.'
    })
  }

  const groqKey = config.groqApiKey
  const systemInstructions = getSystemInstructions()

  // 1. Ambil data dokumen internal dari Qdrant jika URL dikonfigurasi
  const retrievedContext = await fetchQdrantKnowledge(latestMessage, config)

  // 2. Bangun System Prompt Ketat (Strict Grounding Boundary)
  let activeSystemPrompt = systemInstructions + `\n\nPERINTAH BATASAN KETAT (STRICT GROUNDING):`

  if (retrievedContext) {
    activeSystemPrompt += `\nBerikut adalah data dokumen resmi Kencana dari basis data WordPress / Qdrant:\n---\n${retrievedContext}\n---\nJawablah berdasarkan data resmi di atas. Tetap patuhi aturan produsen (PT Kepuh Kencana Arum), link distributor (https://kencanaindonesia.co.id/distributor-kencana/), link katalog untuk produk (https://kencanaindonesia.co.id/pdfviewer/katalog-kencana/?auto_viewer=true#page=&zoom=page-fit&pagemode=none), dan WhatsApp CS jika informasi kurang lengkap (https://wa.me/6281131158000).`
  } else {
    activeSystemPrompt += `\nJawablah HANYA terkait informasi resmi produk Kencana Baja Ringan (PT Kepuh Kencana Arum). Jika ditanya produk, sertakan link katalog resmi. Jika ditanya distributor/cabang, sertakan link distributor resmi. Jika ditanya merek kompetitor atau di luar topik, gunakan penolakan standar sesuai instruksi.`
  }

  // 3. GROQ CLOUD AI ENGINE
  if (groqKey) {
    try {
      const groqModel = config.groqModel || 'qwen/qwen3.8-27b'

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: groqModel,
          messages: [
            { role: 'system', content: activeSystemPrompt },
            ...messages.map(m => ({ role: m.role, content: m.content })),
            ...(messages[messages.length - 1]?.content === latestMessage ? [] : [{ role: 'user', content: latestMessage }])
          ],
          temperature: 0.3,
          max_tokens: 800
        })
      })

      if (response.ok) {
        const data = await response.json()
        const replyText = data.choices?.[0]?.message?.content || ''
        if (replyText) {
          return {
            success: true,
            provider: 'groq',
            model: groqModel,
            reply: replyText,
            suggestions: generateSuggestions(replyText, latestMessage)
          }
        }
      } else {
        const errText = await response.text()
        console.error(`[MiCan Chatbot] Groq API error ${response.status}:`, errText)
      }
    } catch (err: any) {
      console.warn('[MiCan Chatbot] Groq connection failed, using Fallback Engine:', err?.message)
    }
  }

  // 4. SMART FALLBACK ENGINE
  const fallback = getSmartFallbackReply(latestMessage)
  return {
    success: true,
    provider: 'fallback',
    model: 'kencana-smart-assistant',
    reply: fallback.reply,
    suggestions: fallback.suggestions,
    note: 'Jawaban disajikan via Smart Knowledge Engine Kencana.'
  }
})

function generateSuggestions(reply: string, query: string): string[] {
  const lower = (reply + ' ' + query).toLowerCase()
  if (lower.includes('distributor') || lower.includes('cabang')) {
    return ['Tampilkan Katalog', 'Hubungi CS WhatsApp', 'Keunggulan KENCANA']
  }
  if (lower.includes('katalog') || lower.includes('produk')) {
    return ['Cek Distributor', 'Hubungi CS WhatsApp', 'Produsen Kencana']
  }
  if (lower.includes('produsen') || lower.includes('pabrik')) {
    return ['Cek Distributor', 'Tampilkan Katalog', 'Hubungi CS WhatsApp']
  }
  return ['Tampilkan Katalog', 'Cek Distributor', 'Hubungi CS WhatsApp']
}
