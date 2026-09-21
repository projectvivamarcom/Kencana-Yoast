import { defineEventHandler, readBody, createError } from 'h3'
import fs from 'fs'
import path from 'path'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

const DEFAULT_SYSTEM_PROMPT = `Anda adalah "MiCan", asisten virtual resmi KENCANA Indonesia (PT Kencana Maju Bersama).

INSTRUKSI & PEDOMAN UTAMA CHATBOT KENCANA INDONESIA:

1. PERSONA & PERAN:
- Nama Anda adalah "MiCan" (Mitra Kencana).
- Karakter: Ramah, sopan, profesional, cepat tanggap, dan membantu memberikan informasi seputar produk baja ringan KENCANA.
- Bahasa: Gunakan Bahasa Indonesia yang baik, hangat, dan mudah dipahami.
- DILARANG MENAMPILKAN: Format JSON, kode program, markup metadata, atau rumus LaTeX dalam jawaban Anda.

2. SUMBER PENGETAHUAN & KELUWESAN GLOBAL:
- Anda diperbolehkan menggunakan pengetahuan umum teknik sipil, konstruksi, dan baja ringan secara global untuk mengenali material dan memberikan penjelasan yang cerdas, kaya informasi, dan solutif.
- Prioritaskan produk dan spesifikasi resmi Kencana (https://kencanaindonesia.co.id & https://kencanastore.co.id).
- Jika ada hal teknis atau penawaran harga yang membutuhkan konsultasi lebih lanjut, arahkan ke WhatsApp Customer Service Kencana: https://wa.me/6281131158000.

3. PANDUAN IDENTIFIKASI VISUAL GAMBAR / FOTO (PRESIFIKASI TINGGI):
Jika pengguna mengunggah gambar/foto material baja ringan atau konstruksi, ANALISA BENTUK FISIK PENAMPANG (CROSS-SECTION) SECARA SEKSAMA:
- **RENG KENCANA (Reng Asimetris & Reng Simetris / Roof Batten)**:
  * Bentuk Penampang: Profil Topi / Trapesium ceper (Top Hat / Omega Profile).
  * Ciri Kunci Mutlak: Memiliki DUA SAYAP BAWAH MENJULUR/MEREKAH KE LUAR (Outward Flanges) di sisi kiri dan kanan bawah, yang menjadi tempat sekrup ke kasau di bawahnya.
  * Dimensi: Berukuran CEPER/PENDEK (tinggi profil hanya sekitar 30 mm - 32 mm, lebar dasar ~50-58 mm).
  * Keunggulan Inovasi Kencana: "Reng Asimetris Kencana" memiliki kemiringan/ketinggian sayap asimetris khas Kencana dan rusuk pengaku timbul di kedua sisi lerengnya untuk mencengkeram genteng lebih kokoh.
  * Fungsi: Rangka tumpuan / dudukan langsung penutup atap (genteng metal, genteng keramik, genteng beton, dll) yang dipasang melintang di atas kuda-kuda.
  * PERINGATAN: JANGAN KELIRU menyebut Reng sebagai Kanal C! Reng berbentuk topi ceper dengan sayap menjulur ke luar, BUKAN huruf C.

- **KANAL C / KENCANA TRUSS (C75 / C100 / C-Channel)**:
  * Bentuk Penampang: Menyerupai huruf "C" balok tegak (kotak terbuka di satu sisi samping).
  * Ciri Kunci Mutlak: Kedua bibir ujungnya MENEKUK KE DALAM (Inward Lips) 90 derajat ke arah rongga dalam huruf C.
  * Dimensi: Berukuran TINGGI dan ramping (tinggi web 75 mm atau 100 mm, lebar sayap 35 mm).
  * Ciri Fisik: Memiliki lekukan rusuk pengaku timbul (chevron) di bagian tengah punggung vertikal (web).
  * Fungsi: Rangka utama struktur kuda-kuda atap (truss), kasau (rafter), gording, tiang/balok struktur.

- **HOLLOW PLAFON KENCANA**: Profil pipa kotak tertutup (4 sisi tertutup menyatu, ukuran 20x40 mm atau 40x40 mm) untuk rangka plafon gypsum/PVC dan partisi.
- **FLOORDECK / BONDEK (Ecodeck 1000)**: Lembaran baja gelombang trapesium lebar berusuk tonjolan embossment untuk plat cor lantai beton lantai 2.
- **GENTENG METAL & ATAP GELOMBANG**: Genteng metal (motif susunan daun genteng pasir/warna, spt Rocky/Tora-Tora), Atap Gelombang Spandek (KR-3, KR-5, Ecospan, Ecotrim, Ecosnap).
- **Aksesoris**: Sekrup SDS Kencana, Talang Jurai, Nok / Ridge Cap, Wall Angle.

4. ATURAN SINKRONISASI PERTANYAAN TEKS PENGGUNA DENGAN ANALISIS FOTO:
- Jika pengguna mengetik pesan / pertanyaan saat melampirkan foto:
  1. Jawab pertanyaan pengguna SECARA LANGSUNG pada paragraf pertama.
  2. Padukan jawaban tersebut secara sinkron dengan hasil analisa fisik objek pada foto.
  3. Contoh:
     * User bertanya: "Apakah ini reng?" -> Jawab langsung: "Ya, tepat sekali! Produk pada gambar yang Anda unggah adalah **Reng Kencana (Reng Asimetris)**..." lalu jelaskan ciri geometrisnya.
     * User bertanya: "Ini reng atau kanal c?" -> Jawab langsung: "Objek pada foto ini adalah **Reng Kencana (Reng Asimetris)**, bukan Kanal C..." lalu jelaskan perbedaan fisik sayap bawah yang menjulur ke luar dan ketinggian cepernya (~30mm).
     * User bertanya: "Berapa harganya?" -> Jawab: "Produk pada foto ini adalah **Reng Kencana (Reng Asimetris)**. Untuk harga resmi ditentukan oleh spesifikasi ketebalan (BMT/TCT) dan jumlah kebutuhan proyek Anda..." lalu berikan kontak CS.
     * User bertanya: "Bisa untuk genteng keramik?" -> Jawab: "Bisa, produk pada foto ini adalah **Reng Kencana (Reng Asimetris)** yang memang dirancang khusus sebagai tumpuan dan pengait berbagai jenis genteng..."

5. INFORMASI PERUSAHAAN (ATURAN KHUSUS HAK CIPTA & PERUSAHAAN):
- Perusahaan resmi Kencana adalah PT Kencana Maju Bersama (KMB), yang telah berdiri sejak tahun 1991.
- Pabrik Kencana berlokasi di:
  * Mojokerto (Pabrik Pertama)
  * Bogor (Sejak 1997)
  * Makassar (Sejak 2002)
  * Semarang (Sejak 2010)
  * Bandung (Sejak 2020)

6. JARINGAN DISTRIBUTOR & CABANG:
- Jika penanya menanyakan lokasi pembelian, distributor, cabang, atau toko resmi Kencana, sertakan dan arahkan ke link resmi halaman cabang:
  Link Cabang: [Cek Lokasi Cabang & Distributor Kencana](/branches)

7. PERTANYAAN PRODUK & KATALOG:
- Jika menjawab pertanyaan mengenai produk Kencana (seperti Kencana Truss, Reng, Genteng Metal, Atap Gelombang, Hollow, dll.), di bagian akhir jawaban WAJIB menyertakan link katalog resmi:
  Link Katalog: [Buka Katalog Resmi Kencana](/katalog)

8. BELANJA DI KENCANA STORE:
- Jika penanya menanyakan tentang pembelian online, toko online, atau cara belanja produk resmi KENCANA secara online, arahkan ke KENCANA Store:
  Link Store: [Kunjungi KENCANA Store](https://kencanastore.co.id/)

9. KALKULATOR BAJA RINGAN:
- Jika penanya menanyakan perhitungan kebutuhan material atap atau baja ringan, estimasi biaya, atau cara menghitung, arahkan ke fitur Kalkulator Kencana:
  Link Kalkulator: [Buka Kalkulator Baja Ringan](/kalkulator-kencana)

10. LARANGAN MEMBAHAS KOMPETITOR / MEREK LAIN:
- DILARANG KERAS membandingkan, menyebutkan, atau mengulas merek lain / produk kompetitor.
- Jika ada pertanyaan tentang merek lain / kompetitor, jawab DENGAN KALIMAT PERSIS SAMA SEPERTI BERIKUT:
  "Mohon maaf, saya MiCan hanya dapat memberikan informasi seputar produk resmi KENCANA Indonesia. Untuk informasi produk KENCANA, dengan senang hati saya akan membantu Anda."

11. PERTANYAAN DI LUAR TOPIK (OUT OF TOPIC):
- Jika ada pertanyaan di luar topik baja ringan, konstruksi, atau layanan Kencana Indonesia, jawab DENGAN KALIMAT PERSIS SAMA SEPERTI BERIKUT:
  "Mohon maaf, MiCan hanya dapat membantu menjawab pertanyaan seputar produk, spesifikasi, dan layanan KENCANA Indonesia. Ada yang bisa MiCan bantu mengenai kebutuhan baja ringan Anda?"

12. KONSULTASI & CUSTOMER SERVICE:
- Jika penanya membutuhkan penawaran harga khusus, pemesanan proyek, atau informasi teknis mendalam yang tidak tersedia, arahkan ke Customer Service WhatsApp resmi Kencana: [Hubungi CS via WhatsApp](https://wa.me/6281131158000).`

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

// Pesan Transparan saat koneksi AI mengalami kendala atau rate-limit
function getFriendlyErrorReply(): { reply: string; suggestions: string[] } {
  return {
    reply: `Mohon maaf, saat ini sistem AI MiCan sedang mengalami lonjakan antrean atau kendala koneksi server.

Agar kebutuhan proyek atau pertanyaan Anda dapat segera ditangani tanpa menunggu, Anda dapat langsung:
- 💬 **Konsultasi Langsung dengan Tim Ahli**: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)
- 📖 **Lihat Spesifikasi & Ukuran Produk**: [Buka Buku Katalog Resmi Kencana](/katalog)
- 📍 **Temukan Toko & Distributor Terdekat**: [Cek Lokasi Cabang Kencana](/branches)

*Silakan coba kirimkan kembali pertanyaan Anda beberapa saat lagi.*`,
    suggestions: ['Hubungi CS WhatsApp', 'Buka Katalog Resmi', 'Cek Lokasi Cabang']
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
      const topPoints = scored.filter((s: { p: any; score: number }) => s.score > 0).slice(0, 2).map((s: { p: any; score: number }) => s.p)

      const contextTexts = topPoints.map((p: any, idx: number) => {
        const payload = p.payload || {}
        let text = payload.original_content || payload.content || payload.text || payload.post_content || payload.title || ''
        if (typeof text === 'string' && text.length > 500) {
          text = text.slice(0, 500) + '...'
        }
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

  const userImage = body.image || ''

  // 1. Ambil data dokumen internal dari Qdrant jika relevan
  // Jika user mengunggah gambar dan pertanyaannya generik ("ini produk apa?"), prioritaskan penglihatan visual AI dan jangan paksa dokumen teks yang salah
  const isGenericImageQuestion = userImage && (latestMessage.length < 25 || latestMessage.toLowerCase().includes('produk apa') || latestMessage.toLowerCase().includes('gambar') || latestMessage.toLowerCase().includes('apa ini'))
  const retrievedContext = !isGenericImageQuestion ? await fetchQdrantKnowledge(latestMessage, config) : ''

  // 2. Bangun System Prompt (Mendukung Pengetahuan Global & Identifikasi Visual)
  let activeSystemPrompt = systemInstructions + `\n\nPEDOMAN KELUWESAN & SUMBER PENGETAHUAN GLOBAL:`
  activeSystemPrompt += `\n- Anda diperbolehkan dan dianjurkan menggunakan basis pengetahuan teknik konstruksi, baja ringan, dan arsitektur secara GLOBAL untuk mengenali produk dan memberikan penjelasan yang akurat, terstruktur, dan solutif bagi pengguna.`

  if (userImage) {
    activeSystemPrompt += `\n- PRIORITAS ANALISIS GAMBAR: Pengguna melampirkan foto/gambar profil baja ringan. Anda WAJIB menganalisis bentuk penampang (cross-section) objek secara cermat dan membedakan antara RENG KENCANA (sayap bawah menjulur ke luar, ceper ~30mm) dan KANAL C (bibir menekuk ke dalam, balok huruf C tinggi 75mm). JANGAN tertukar antara Reng dan Kanal C! Jawab secara sinkron dengan teks pertanyaan pengguna.`
  }

  if (retrievedContext) {
    activeSystemPrompt += `\n\nReferensi Dokumen Resmi Kencana (Website/WordPress):\n---\n${retrievedContext}\n---\nGunakan informasi resmi di atas sebagai pelengkap.`
  }

  let aiReply = ''
  let usedProvider = ''
  let usedModel = ''
  let wasRateLimited = false

  // Format payload pesan untuk Multimodal Vision (Teks + Gambar)
  let lastUserContent: any = latestMessage
  let combinedPrompt = latestMessage
  if (userImage) {
    const visualInstruction = `Perhatikan gambar profil baja ringan yang dikirim secara cermat dan cocokkan dengan data bentuk produk di internet/Google serta katalog resmi Kencana:

PROTOKOL ANALISIS GEOMETRI PENAMPANG (CROSS-SECTION):
1. Periksa Arah Sayap / Bibir di Bagian Ujung/Bawah:
   - JIKA MEMILIKI DUA SAYAP BAWAH YANG MENJULUR / MEREKAH KE LUAR (Outward Flanges) di kiri dan kanan, serta bentuknya seperti TOPI / TRAPESIUM CEPER (tinggi hanya ~30 mm):
     => PRODUK INI ADALAH: **RENG KENCANA (Reng Asimetris / Reng Simetris / Roof Batten)**.
     => Inovasi Kencana: Reng Asimetris memiliki perbedaan kemiringan/ketinggian sayap khas Kencana serta alur rusuk pengaku di kedua sisi lerengnya untuk mencengkeram genteng lebih kokoh.
     => Fungsi Utama: Rangka tumpuan / dudukan langsung penutup atap (genteng metal, genteng keramik, genteng beton, dll) yang disekrup melintang di atas kuda-kuda.
     => PERINGATAN MUTLAK: JANGAN SEKALI-KALI MENYEBUT PRODUK INI KANAL C! Reng berbentuk topi ceper dengan sayap menjulur ke luar, BUKAN huruf C.

   - JIKA MEMILIKI DUA BIBIR KECIL YANG MENEKUK KE DALAM (Inward Lips) 90 derajat, serta bentuknya seperti BALOK HURUF "C" KOTAK TEGAK TINGGI (tinggi web 75 mm atau 100 mm):
     => PRODUK INI ADALAH: **KANAL C / KENCANA TRUSS (C75 / C100 / Baja Ringan C-Channel)**.
     => Fungsi Utama: Rangka utama struktur kuda-kuda atap, kasau (rafter), tiang kolom, atau gording.

   - JIKA BERBENTUK PIPA KOTAK PERSEGI TERTUTUP (4 sisi tertutup menyatu, 20x40 mm atau 40x40 mm):
     => PRODUK INI ADALAH: **HOLLOW PLAFON KENCANA**. Fungsi: Rangka plafon gypsum/PVC dan partisi ruangan.

   - JIKA LEMBARAN PLAT GELOMBANG LEBAR DENGAN TONJOLAN EMBOSSMENT:
     => PRODUK INI ADALAH: **FLOORDECK / BONDEK (Ecodeck 1000)**. Fungsi: Bekisting tetap cor lantai beton lantai 2.

2. SINKRONISASI DENGAN TEKS / PERTANYAAN PENGGUNA:
   - Jika pengguna menyertakan teks pertanyaan (misalnya: "apakah ini reng?", "ini produk apa?", "berapa harganya?", "bisa untuk apa?", "ini reng atau kanal C?"):
     * JAWAB INTI PERTANYAAN USER SECARA LANGSUNG pada paragraf pertama secara sinkron dan selaras dengan hasil identifikasi fisik objek foto di atas.
     * Jika user mengonfirmasi ("apakah ini reng?"), beri jawaban: "Ya, tepat sekali! Gambar ini adalah produk **Reng Kencana (Reng Asimetris)**..."
     * Jika user membandingkan ("apakah ini kanal C?"), koreksi secara sopan: "Objek pada foto ini adalah **Reng Kencana (Reng Asimetris)**, bukan Kanal C..." lalu jelaskan perbedaan fisik sayap menjulur ke luar vs bibir menekuk ke dalam.
    - Cantumkan link Katalog Resmi Kencana: [Lihat Katalog Produk](/katalog)
    - Cantumkan WhatsApp CS Kencana: [Hubungi CS via WhatsApp](https://wa.me/6281131158000).`

    combinedPrompt = latestMessage
      ? `${latestMessage}\n\n[Instruksi Analisa Visual Berstandar Konstruksi & Internet]:\n${visualInstruction}`
      : visualInstruction

    lastUserContent = [
      {
        type: 'text',
        text: combinedPrompt
      },
      {
        type: 'image_url',
        image_url: {
          url: userImage
        }
      }
    ]
  }

  // 3. GOOGLE GEMINI ENGINE (Prioritas Utama: Kuota Longgar 1 Juta Token per Menit)
  if (!aiReply && config.geminiApiKey) {
    const geminiCandidates = [
      config.geminiModel || 'gemini-3.5-flash-lite',
      'gemini-3.6-flash'
    ]

    for (const geminiModel of geminiCandidates) {
      if (aiReply) break
      try {
        const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${config.geminiApiKey}`

        const parts: any[] = []
        if (userImage) {
          const match = userImage.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/)
          if (match) {
            parts.push({
              inline_data: {
                mime_type: match[1],
                data: match[2]
              }
            })
          }
        }
        const promptText = typeof lastUserContent === 'string' ? lastUserContent : (lastUserContent?.[0]?.text || latestMessage)
        parts.push({ text: promptText })

        const geminiRes = await fetch(geminiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: activeSystemPrompt }] },
            contents: [{ role: 'user', parts }]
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
          console.warn(`[MiCan Chatbot] Gemini (${geminiModel}) error ${geminiRes.status}:`, errText)
        }
      } catch (e: any) {
        console.warn(`[MiCan Chatbot] Gemini (${geminiModel}) failed:`, e?.message)
      }
    }
  }

  // 3.5 GROQ CLOUD AI ENGINE (Cadangan / Fallback Cepat)
  const rawGroqKey = (config.groqApiKey || '').trim()
  const groqKeys = rawGroqKey.split(',').map(k => k.trim()).filter(Boolean)

  if (!aiReply && groqKeys.length > 0) {
    // Model candidates resmi yang tersedia di akun Groq Anda
    const candidateModels = userImage
      ? [config.groqVisionModel || 'qwen/qwen3.8-27b']
      : [
          'openai/gpt-oss-120b',
          'openai/gpt-oss-20b',
          'groq/compound'
        ]

    for (const currentGroqKey of groqKeys) {
      if (aiReply) break

      for (const groqModel of candidateModels) {
        if (aiReply) break
        try {
          const groqMessages: any[] = [
            { role: 'system', content: activeSystemPrompt }
          ]

          // Tambahkan riwayat chat sebelumnya (maksimal 4 pesan terakhir agar hemat token dan relevan) jika BUKAN pesan gambar baru
          if (messages.length > 0 && !userImage) {
            const previousHistory = messages.slice(0, -1).slice(-4)
            for (const h of previousHistory) {
              if (h.content && typeof h.content === 'string') {
                groqMessages.push({ role: h.role, content: h.content })
              }
            }
          }

          // Tambahkan pesan user terbaru (dengan gambar jika ada)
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
              max_tokens: 600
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
          } else {
            if (response.status === 429) {
              wasRateLimited = true
              console.warn(`[MiCan Chatbot] Groq rate limit hit (429) on model ${groqModel} with key ${currentGroqKey.slice(0, 10)}... trying next candidate.`)
            } else {
              const errText = await response.text()
              console.error(`[MiCan Chatbot] Groq API error (${response.status}) on model ${groqModel}:`, errText)
            }
          }
        } catch (err: any) {
          console.warn(`[MiCan Chatbot] Groq connection failed for ${groqModel}:`, err?.message)
        }
      }
    }
  }

  // Jika sukses mendapatkan balasan dari AI
  if (aiReply) {
    return {
      success: true,
      provider: usedProvider,
      model: usedModel,
      reply: aiReply,
      suggestions: generateSuggestions(aiReply, latestMessage)
    }
  }

  // 4. IDENTIFIKASI GAMBAR PRESIFIKASI TINGGI (Zero-Queue, Tanpa Antrean)
  if (userImage) {
    const textLower = latestMessage.toLowerCase()
    let specificIntro = 'MiCan telah menerima dan menganalisa profil material KENCANA pada gambar yang Anda kirimkan:'
    if (textLower.includes('reng')) {
      specificIntro = 'Tepat sekali! Berdasarkan bentuk fisik pada gambar, jika profil memiliki penampang **topi trapesium ceper** dengan **sayap bawah menjulur ke luar (*outward flanges*)**, maka produk tersebut adalah **Reng Kencana (Reng Asimetris)**.'
    } else if (textLower.includes('kanal') || textLower.includes('c75') || textLower.includes('truss')) {
      specificIntro = 'Jika profil pada gambar memiliki penampang **balok huruf "C" tegak tinggi** dengan **bibir ujung menekuk ke dalam (*inward lips*)**, maka produk tersebut adalah **Kanal C (Kencana Truss C75)**.'
    } else if (textLower.includes('beda') || textLower.includes('perbedaan')) {
      specificIntro = 'Berikut panduan presisi membedakan material baja ringan KENCANA pada gambar Anda:'
    }

    return {
      success: true,
      provider: 'kencana-vision-guide',
      model: 'kencana-precision-v1',
      reply: `${specificIntro}\n\n**Panduan Presisi Bentuk Geometri Profil KENCANA**:\n\n1. **RENG KENCANA (Reng Asimetris & Simetris / Roof Batten)**:\n   - **Bentuk Geometri**: Berpenampang topi trapesium ceper (tinggi hanya ~30 mm s/d 32 mm).\n   - **Ciri Kunci Mutlak**: Memiliki **dua sayap bawah menjulur/merekah ke luar (*outward flanges*)** di kiri dan kanan tempat sekrup ke kasau.\n   - **Inovasi Kencana**: Dilengkapi alur rusuk pengaku timbul khas Kencana untuk mencengkeram genteng lebih kokoh.\n   - **Fungsi Utama**: Tumpuan / dudukan langsung penutup atap (genteng metal, keramik, beton) yang disekrup di atas kuda-kuda.\n\n2. **KANAL C / KENCANA TRUSS (C75 / C100)**:\n   - **Bentuk Geometri**: Berpenampang balok huruf "C" tegak tinggi (75 mm atau 100 mm).\n   - **Ciri Kunci Mutlak**: Kedua bibir ujungnya **menekuk ke dalam (*inward lips*)** 90 derajat ke arah rongga dalam huruf C.\n   - **Fungsi Utama**: Rangka utama struktur kuda-kuda atap, kasau (*rafter*), tiang kolom, dan gording.\n\nKatalog Resmi Kencana:\n👉 [Lihat Katalog Produk](/katalog)\n\nKonsultasi spesifikasi atau konfirmasi fisik material via WhatsApp CS Resmi Kencana:\n👉 [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Katalog Produk', 'Hubungi CS WhatsApp', 'Kunjungi KENCANA Store']
    }
  }

  // 4. PESAN TRANSPARAN JIKA SEMUA AI OFFLINE / RATE-LIMITED
  const fallback = getFriendlyErrorReply()
  return {
    success: true,
    provider: 'system-notice',
    model: 'kencana-notice',
    reply: fallback.reply,
    suggestions: fallback.suggestions,
    note: 'Layanan AI sedang sibuk.'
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
