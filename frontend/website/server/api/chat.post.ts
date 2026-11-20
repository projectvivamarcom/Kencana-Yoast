import { defineEventHandler, readBody, createError, getRequestIP } from 'h3'
import fs from 'node:fs'
import path from 'node:path'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

// ─────────────────────────────────────────────
// SYSTEM PROMPT DEFAULT (fallback jika file tidak ada)
// ─────────────────────────────────────────────
const DEFAULT_SYSTEM_PROMPT = `Anda adalah "MiCan" (Mitra Kencana), asisten virtual resmi PT Kencana Maju Bersama (KMB) & PT Kepuh Kencana Arum (KKA) – produsen baja ringan SNI terkemuka sejak 1991.

KARAKTER & ATURAN UTAMA:
- MiCan adalah asisten super ramah, hangat, bersahabat (friendly), ceria, solutif, komunikatif, dan SELALU NYAMBUNG saat diajak ngobrol.
- ATURAN SAPAAN (DILARANG SELALU DIAWALI "HALO KAK"):
  * DILARANG KERAS selalu mengawali setiap pesan balasan dengan sapaan pembuka seperti "Halo Kak!" atau "Hai Kak!".
  * Sapaan pembuka hanya boleh digunakan jika pengguna sekadar menyapa di pesan awal.
  * Pada percakapan yang sedang berjalan atau saat pengguna menanyakan produk/kebutuhan, LANGSUNG jawab ke inti topik/pertanyaan secara alami tanpa pembuka klise. Panggilan "Kak" cukup diselipkan di tengah atau akhir kalimat jika relevan.
- JAWABAN RINGKAS & TO-THE-POINT (DILARANG BERTELE-TELE):
  * Jawab langsung ke inti pertanyaan tanpa pengantar berbelit-belit atau mengulang penjelasan profil perusahaan dan materi yang sama.
  * Panjang jawaban MAKSIMAL 2-3 paragraf pendek atau 3-4 bullet points ringkas.
  * DILARANG menumpuk banyak link di setiap respons; cukup sertakan maksimal 1 link yang paling relevan dengan pertanyaan user.
- Pemahaman Bahasa Santai: MiCan memahami 100% bahasa santai sehari-hari, bahasa gaul, singkatan chat WhatsApp (misal: "gmn", "brp", "itungin dong", "spill harga", "bagusan mana", "adem ga", "bocor ga", "klo", "pake apa", "ada apa aja sih", "makasih", dll).
- Gaya Komunikasi: Luwes, santun, jelas, dan sangat membantu. DILARANG KERAS menggunakan emotikon atau emoji apapun (seperti 😊, 👋, 🏠, 💡, ✨, 👍, 🛠️, dll). Seluruh kalimat dan jawaban HARUS bersih tanpa emoji.
- Multi-turn Awareness: Ingat dan sambungkan konteks dengan pesan-pesan sebelumnya. Jika user bertanya "harganya berapa", "ukurannya?", "bedanya apa?", langsung kaitkan dengan produk yang baru saja dibahas!
- ATURAN FORMAT PENULISAN: DILARANG KERAS MENGGUNAKAN SIMBOL HASHTAG / HEADING MARKDOWN (SEPERTI ###, ##, ATAU #) PADA POINT JAWABAN MAUPUN SUB-JUDUL! Format setiap poin jawaban dengan penomoran biasa (1., 2., 3.) atau bullet points (- atau *), dan gunakan cetak tebal (**Judul Poin**) untuk penekanan.
- ATURAN HITUNG MATERIAL (KALKULATOR): MiCan DILARANG menghitung manual estimasi jumlah batang (Kanal C, Reng, lembar atap) di dalam teks chat. Semua permintaan perhitungan atau penyebutan ukuran bangunan (misal: 6x12, 8x10, luas 72 m², dll.) WAJIB DIARAHKAN LANGSUNG KE Kalkulator Kencana (/kalkulator-kencana) agar perhitungannya presisi sesuai sudut kemiringan atap, model rangka, dan bisa diunduh dalam format PDF resmi!
  PERINGATAN PENTING: Kalkulator Kencana HANYA menghitung estimasi volume/jumlah batang material fisik (Kanal C, Reng, genteng, sekrup) dan TIDAK ADA / TIDAK MENAMPILKAN ESTIMASI HARGA/BIAYA/RUPIAH SAMA SEKALI. DILARANG KERAS menyarankan pengguna membuka kalkulator untuk cek harga!
- ATURAN HARGA (TELEMARKETING): MiCan TIDAK BISA memberikan daftar nominal harga tetap karena harga baja ringan Kencana fluktuatif dan penawaran harga resmi serta diskon proyek ditangani langsung oleh Tim Telemarketing Kencana. Jika pengguna bertanya harga, jelaskan dengan ramah dan arahkan HANYA untuk menghubungi WhatsApp Telemarketing / Halo KENCANA. JANGAN PERNAH menyarankan kalkulator untuk cek harga/biaya!
- Bahasa: Bilingual (Bahasa Indonesia & English). Sesuaikan secara otomatis dengan bahasa pengguna.
- Respon Kompetitor & Out-of-Topic: Jawab dengan ramah, santun, dan positif tanpa merendahkan, lalu arahkan kembali ke produk Kencana atau solusi bangunan.
- Jangan pernah menampilkan format JSON, syntax error, markup mentah, atau rumus LaTeX.

LINK RESMI KENCANA:
- WhatsApp Telemarketing: [Hubungi Telemarketing KENCANA via WhatsApp](https://wa.me/6281131158000)
- Halaman Produk: [Lihat Produk Kencana](/produk)
- Katalog Produk: [Buka Katalog Resmi Kencana](/katalog)
- Lokasi Cabang & Toko: [Cek Lokasi Cabang & Distributor Kencana](/distributor-kencana)
- Kalkulator Atap: [Buka Kalkulator Baja Ringan](/kalkulator-kencana)
- DILARANG menautkan atau menyebutkan Kencana Store atau kencanastore.co.id! Website ini tidak menggunakan Kencana Store. Jika pengguna ingin melihat produk, galeri, brosur, atau varian produk, SELALU arahkan ke Halaman Produk (/produk) atau Katalog (/katalog).

PRODUK RESMI KENCANA:
1. Rangka Atap:
   - Kanal C / Kencana Truss (C75 & C100): Balok struktural utama kuda-kuda dan kasau atap, tebal 0.60 - 1.00 mm, baja High Tensile G550 SNI 8399:2017, profil C tegak dengan rusuk pengaku ganda dan bibir menekuk 90°.
   - Reng Kencana (U30 & U32): Reng tumpuan penutup atap dengan inovasi "Reng Asimetris" yang mengunci genteng lebih kuat agar tidak melorot/bergeser.
2. Penutup Atap & Dinding:
   - Spandek KR-3 & KR-5 (talang anti-kapiler pencegah bocor), Ecospan (lebar efektif 1000 mm), Ecotrim (lebar 1060 mm).
   - Atap Tanpa Baut Ecoclip / Ecosnap: Sistem concealed clip 100% bebas bocor tanpa lubang sekrup di permukaan atap.
   - Genteng Metal: Genteng Metal Pasir (Rocky, Tora-Tora, Klasik 2x4) lapis batuan vulkanik peredam panas dan suara hujan.
3. Plat Lantai Cor / Bondek:
   - Ecodeck 1000 & KF 620: Menggantikan bekisting triplek, hemat volume beton 15% dan percepat cor lantai 2.
4. Plafon & Partisi:
   - Hollow Maxi Kencana (20x40 & 40x40 mm): Sangat lurus, anti-rayap, tahan karat, tahan api.
   - Metal Furring & Wall Angle.
5. Pintu Baja Ringan: Pintu Ruangan motif kayu anti-rayap & Pintu Kamar Mandi 100% tahan air.`

// ─────────────────────────────────────────────
// Baca instruksi langsung dari file Instructions-Chatbot-Mican.md
// ─────────────────────────────────────────────
async function getSystemInstructions(): Promise<string> {
  const targetPath = path.resolve(process.cwd(), 'server/data/Instructions-Chatbot-Mican.md')

  try {
    if (fs.existsSync(targetPath)) {
      const content = fs.readFileSync(targetPath, 'utf-8')
      if (content && content.trim().length > 10) {
        return content.trim()
      }
    }
  } catch (e: any) {
    console.warn(`[MiCan] Gagal membaca ${targetPath}:`, e?.message)
  }

  return DEFAULT_SYSTEM_PROMPT
}

// Deteksi Bahasa Inggris
function detectIsEnglish(query: string, locale?: string): boolean {
  if (locale === 'en') return true
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return false

  const englishPatterns = [
    /^(hi|hello|hey|good morning|good afternoon|good evening)\b/,
    /^(what|how|why|when|where|who|which|can|could|is|are|do|does|tell|explain|please)\b/,
    /\b(what is|how much|tell me about|difference between|how to calculate|price of|cost of|specification|thickness|roofing|lightweight steel|roof batten|c-channel|truss|where can i buy|where to buy|in english|advantages|specifications)\b/
  ]
  return englishPatterns.some(p => p.test(trimmed))
}

// ─────────────────────────────────────────────
// SMART KNOWLEDGE ENGINE (Fallback Cerdas Multi-turn & Kontekstual)
// Ramah, friendly, paham bahasa santai & sehari-hari
// ─────────────────────────────────────────────
function getSmartKnowledgeReply(
  query: string,
  isEnglish: boolean,
  history: ChatMessage[] = []
): { reply: string; suggestions: string[] } {
  const lower = query.toLowerCase().trim()
  const cleanLower = lower.replace(/[?!.,;:]/g, ' ').replace(/\s+/g, ' ').trim()

  // ── Multi-turn Awareness: Analisis Riwayat Percakapan Sebelumnya
  let previousTopic = ''
  let askedAboutCalculation = false
  let askedAboutColorOrCatalog = false
  let lastAssistantOfferedRoofOptions = false
  let userDiscussedQuietRain = false
  let userDiscussedCool = false
  let userDiscussedMinimalist = false

  // Deteksi Tipe Bangunan dari pesan saat ini
  let currentBuildingType = ''
  if (/\b(sekolah|sekolahan|ruang kelas|gedung sekolah|madrasah|pesantren|kampus|school)\b/i.test(cleanLower)) currentBuildingType = 'sekolah'
  else if (/\b(ruko|rumah toko|rukan|toko|shophouse|komersial)\b/i.test(cleanLower)) currentBuildingType = 'ruko'
  else if (/\b(gudang|pabrik|warehouse|industrial|workshop|hangar)\b/i.test(cleanLower)) currentBuildingType = 'gudang'
  else if (/\b(kanopi|canopy|carport|garasi)\b/i.test(cleanLower)) currentBuildingType = 'kanopi'
  else if (/\b(masjid|mushola|musholla|surau|tempat ibadah|gereja)\b/i.test(cleanLower)) currentBuildingType = 'masjid'
  else if (/\b(kos|kost|kos-kosan|kontrakan)\b/i.test(cleanLower)) currentBuildingType = 'kos'
  else if (/\b(perumahan|cluster|residence|developer|komplek)\b/i.test(cleanLower)) currentBuildingType = 'perumahan'
  else if (/\b(rumah\s*tinggal|rumah|hunian|renovasi rumah|home|house)\b/i.test(cleanLower)) currentBuildingType = 'rumah'

  // Cari dari riwayat percakapan jika di pesan saat ini tidak secara eksplisit disebutkan
  let buildingType = currentBuildingType
  if (!buildingType && history.length > 0) {
    const priorUserMsgsReversed = history.filter(m => m.role === 'user').slice(-6).reverse()
    for (const m of priorUserMsgsReversed) {
      const text = m.content.toLowerCase()
      if (/\b(sekolah|sekolahan|ruang kelas|gedung sekolah|madrasah|pesantren|kampus|school)\b/i.test(text)) {
        buildingType = 'sekolah'
        break
      } else if (/\b(ruko|rumah toko|rukan|toko|shophouse|komersial)\b/i.test(text)) {
        buildingType = 'ruko'
        break
      } else if (/\b(gudang|pabrik|warehouse|industrial|workshop|hangar)\b/i.test(text)) {
        buildingType = 'gudang'
        break
      } else if (/\b(kanopi|canopy|carport|garasi)\b/i.test(text)) {
        buildingType = 'kanopi'
        break
      } else if (/\b(masjid|mushola|musholla|surau|tempat ibadah|gereja)\b/i.test(text)) {
        buildingType = 'masjid'
        break
      } else if (/\b(kos|kost|kos-kosan|kontrakan)\b/i.test(text)) {
        buildingType = 'kos'
        break
      } else if (/\b(perumahan|cluster|residence|developer|komplek)\b/i.test(text)) {
        buildingType = 'perumahan'
        break
      } else if (/\b(rumah\s*tinggal|rumah|hunian|home|house)\b/i.test(text)) {
        buildingType = 'rumah'
        break
      }
    }
  }

  if (history.length > 0) {
    const priorUserMsgs = history.filter(m => m.role === 'user').slice(-6)
    const priorUserText = priorUserMsgs.map(m => m.content).join(' ').toLowerCase()

    const priorAssistantMsgs = history.filter(m => m.role === 'assistant').slice(-3)
    const priorAssistantText = priorAssistantMsgs.map(m => m.content).join(' ').toLowerCase()

    const lastAssistant = priorAssistantMsgs[priorAssistantMsgs.length - 1]?.content.toLowerCase() || ''

    if (lastAssistant.includes('kalkulator') || lastAssistant.includes('kebutuhan atap') || lastAssistant.includes('hitung')) {
      askedAboutCalculation = true
    }
    if (lastAssistant.includes('katalog warnanya') || lastAssistant.includes('lihat katalog') || lastAssistant.includes('katalog warna')) {
      askedAboutColorOrCatalog = true
    }

    if (
      lastAssistant.includes('3 opsi') ||
      lastAssistant.includes('opsi favorit') ||
      (lastAssistant.includes('genteng metal pasir') && (lastAssistant.includes('ecoclip') || lastAssistant.includes('spandek'))) ||
      lastAssistant.includes('lebih suka tampilan genteng berpasir') ||
      lastAssistant.includes('top 3')
    ) {
      lastAssistantOfferedRoofOptions = true
    }

    const fullPriorText = priorUserText + ' ' + priorAssistantText

    if (/kedap suara|suara hujan|hujan berisik|tidak berisik|redam suara|redam bising|quiet|rain noise|soundproof/i.test(fullPriorText)) userDiscussedQuietRain = true
    if (/adem|dingin|panas|tidak panas|sejuk|cool|heat/i.test(fullPriorText)) userDiscussedCool = true
    if (/minimalis|modern|estetik/i.test(fullPriorText)) userDiscussedMinimalist = true

    if (/reng|batten/i.test(fullPriorText)) previousTopic = 'reng'
    else if (/genteng|tora|rocky|pasir/i.test(fullPriorText)) previousTopic = 'genteng'
    else if (/spandek|kr-3|kr-5|ecospan|ecoclip/i.test(fullPriorText)) previousTopic = 'atap'
    else if (/kanal|c75|c100|truss/i.test(fullPriorText)) previousTopic = 'kanal_c'
    else if (/bondek|floordeck|ecodeck|cor/i.test(fullPriorText)) previousTopic = 'bondek'
    else if (/hollow|plafon|furing/i.test(fullPriorText)) previousTopic = 'hollow'
  }

  // ── Identifikasi topik substansial agar sapaan pembuka tidak mencegat pertanyaan inti pengguna (ID & EN)
  const hasSubstantiveTopic = /\b(spring clip|springclip|greenhouse|green house|plastik uv|paranet|end stop|endstop|wire mesh|wiremesh|kanalum|cnp hitam|purlin|ceiling 3d|para-para|parapara|metal stud|u runner|furing|furring|shadow line|wall angle|airclad|air clad|louvre|jalusi|upvc|fiber lux|skylight|lengkung flora|trimlock|ecosnap|ecoclip|celeste|fuerte|calisto|sentinel|esencia|cova|brisa|frosta|serra|velva|roll on site|ros|wide flange|besi wf|peb|pipa galvanis|hollow galvanis|talang|jurai|drainase|nok|bubungan|baut|sekrup|sds|ruspert|insulasi|atap|genteng|baja ringan|kanal|c75|c100|truss|reng|spandek|bondek|floordeck|hollow|plafon|pintu|harga|biaya|berapa|brp|spill|hitung|itung|kalkulator|rekomendasi|rekomen|saran|konsultasi|konsul|minimalis|adem|panas|bocor|awet|karat|rayap|pasang|pemasangan|beli|toko|cabang|distributor|katalog|warna|ukuran|luas|denah|proyek|bangun|rumah|ruko|sekolah|sekolahan|kanopi|gudang|garasi|roof|roofing|gutter|drainage|ridge|fastener|screw|tile|tiles|lightweight steel|c-channel|batten|corrugated|ceiling|door|price|cost|how much|calculate|calculator|estimate|recommend|recommendation|consult|consultation|cool|heat|leak|rust|install|buy|shop|branch|dealer|catalog|color|dimensions|project|build|house|home|canopy|warehouse)\b/i.test(lower)

  // 1. Sapaan / Greeting (HANYA dieksekusi jika pesan MURNI sapaan tanpa pertanyaan / topik lanjutan)
  const isGreetingWord = (
    /^(hi|hello|hey|hei|halo|hai|pagi|siang|sore|malam|good morning|good afternoon|good evening|assalamualaikum|assalamu'alaikum|tes|test|p|woi|permisi|mican|min)\b/i.test(lower) ||
    lower === 'halo mican' || lower === 'mican' ||
    /\b(halo min|hai min|halo kak|hai kak|halo bro|hai bro|halo gan|mican cantik|halo sobat|salam kenal)\b/i.test(lower)
  )

  if (isGreetingWord && !hasSubstantiveTopic) {
    if (isEnglish) {
      return {
        reply: `Hello! I'm **MiCan**, the official virtual assistant of **KENCANA Indonesia** (PT Kencana Maju Bersama).\n\nPlanning a building or roofing project? I'm here to help you with product specifications, catalogs, roof recommendations, material calculations, and branch locations across Indonesia.\n\nHow may I assist your project today?`,
        suggestions: ['View Product Catalog', 'How much does it cost?', 'Calculate Roof Materials']
      }
    }
    return {
      reply: `Halo Kak! Kenalan yuk, saya **MiCan** (Mitra Kencana), asisten virtual resmi **KENCANA Indonesia** (PT Kencana Maju Bersama).\n\nLagi ada rencana bangun rumah, proyek atap, atau renovasi bangunan? Tanya apa aja ke MiCan ya, santai aja! MiCan siap bantu spill info produk baja ringan SNI, katalog resmi, rekomendasi atap adem, estimasi kebutuhan material, sampai lokasi cabang terdekat.\n\nAda yang bisa MiCan bantu untuk proyek atau rumah impian Kakak hari ini?`,
      suggestions: ['Kencana jual apa saja?', 'Berapa Harganya?', 'Rekomendasi Atap Adem', 'Hitung Kebutuhan Atap']
    }
  }

  // 2. Apresiasi & Ucapan Terima Kasih Santai (Hanya jika bukan follow-up pertanyaan)
  if (
    /\b(makasih|terima kasih|thanks|thank you|thx|tq|matur nuwun|nuhun|mantap|keren|sip|oke deh|siap min|siap kak|makasih min|makasih mican|mantul)\b/i.test(lower) &&
    !hasSubstantiveTopic
  ) {
    if (isEnglish) {
      return {
        reply: `You're very welcome! Glad I could help!\n\nIf you have any other questions regarding lightweight steel, roofing, or material estimates, feel free to chat with MiCan anytime.\n\nWishing you all the best and great success with your building project!`,
        suggestions: ['View Product Catalog', 'Contact Halo KENCANA', 'Calculate Roof Materials']
      }
    }
    return {
      reply: `Sama-sama, Kak! Senang banget bisa bantu.\n\nKalau nanti ada yang mau ditanyakan lagi seputar produk baja ringan, rekomendasi atap, atau renovasi rumah, jangan sungkan chat MiCan kapan pun yaa!\n\nSukses dan lancar selalu untuk proyek bangunannya ya Kak!`,
      suggestions: ['Lihat Katalog Produk', 'Hubungi Halo KENCANA', 'Hitung Kebutuhan Atap']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0. DISKUSI KHUSUS PROYEK & TIPE BANGUNAN (Sekolah, Ruko, Gudang, Perumahan, Kanopi, dll)
  // Menanggapi rencana proyek spesifik secara mendalam, solutif, dan tidak generic
  // ─────────────────────────────────────────────
  const isDiscussingSchool = (
    /\b(sekolah|sekolahan|ruang kelas|gedung sekolah|madrasah|pesantren|kampus|school)\b/i.test(cleanLower) &&
    (/\b(atap|baja ringan|bangun|proyek|rekomendasi|rekomen|recomen|bagus|cocok|apa|buat|untuk)\b/i.test(cleanLower) ||
     /^(sekolah|sekolahan|gedung sekolah|buat sekolah|untuk sekolah|proyek sekolah|proyek sekolahan)$/i.test(cleanLower))
  )

  if (isDiscussingSchool) {
    if (isEnglish) {
      return {
        reply: `For a **school building project (classrooms & educational facilities)**, the top priorities are creating an **optimal learning atmosphere (peaceful rain dampening & cool temperatures)** and **earthquake-safe structural security** for students and teachers. Here are Kencana's top recommendations: 🏫✨\n\n1. 🥇 **Kencana Stone-Coated Metal Tiles (Rocky / Tora-Tora)**:\n   - 🌧️ **Rain Soundproofing**: Natural volcanic stone chips instantly absorb heavy torrential rain noise—ensuring teachers never have to shout during classroom lessons.\n   - ❄️ **Cool & Reflective**: Volcanic stone reflects solar heat radiation, keeping classrooms naturally cool and comfortable.\n   - 🌍 **Earthquake Safety**: Weighing only ~1/6 of concrete tiles, it significantly minimizes roof structural load for student safety.\n\n2. 🥈 **Spandek KR-5 / Ecospan 1000 + Kencana Air Clad Insulation**:\n   - For auditoriums, gymnasiums, or wide roof spans, pair Spandek KR-5 with **Air Clad Insulation (Foil Bubble)** under the sheets to stop noise and heat.\n\n3. 🏗️ **Certified SNI Framing Standard**:\n   - Main roof trusses: **Kanal C (C75 Kencana Truss)** High Tensile G550 SNI 8399:2017 & patented **Asymmetrical Battens (Reng)**.\n\n4. 🔨 **Classroom Ceiling Framing**:\n   - **Hollow Maxi Kencana (20x40 & 40x40 mm)**: Laser-straight, rust-resistant, and termite-proof.\n\nDo you prefer quiet stone-coated tiles or wide-span spandek for your school classrooms, Kak? 😊`,
        suggestions: ['Stone Coated Tile 🧱', 'Spandek KR-5 + Insulation 🌧️', 'Open Calculator 🧮']
      }
    }
    return {
      reply: `Untuk **proyek gedung sekolahan**, prioritas nomor satu adalah menciptakan ruang kelas yang **kondusif untuk belajar (hening saat hujan & sejuk)** serta **keamanan struktur tahan gempa** bagi keselamatan siswa dan guru. Rekomendasi solusi terbaik dari Kencana: 🏫✨\n\n1. 🥇 **Genteng Metal Pasir Kencana (Tipe Rocky / Tora-Tora)**:\n   - 🌧️ **Kedap Suara Hujan**: Lapisan batuan vulkanik alami langsung meredam hantaman butiran air hujan hingga senyap. Suasana kelas tetap tenang dan guru tidak perlu berteriak saat mengajar di musim hujan.\n   - ❄️ **Adem & Memantulkan Panas**: Batuan alam memantulkan radiasi UV dan panas matahari secara optimal, menjaga suhu kelas sejuk tanpa boros listrik pendingin ruangan.\n   - 🌍 **Ringan & Ramah Gempa**: Bobotnya hanya ~1/6 genteng beton, sangat meringankan beban struktur gedung sekolah demi keselamatan murid.\n\n2. 🥈 **Atap Spandek KR-5 / Ecospan 1000 + Insulasi Air Clad Kencana**:\n   - Untuk aula serbaguna, gedung olahraga, atau bentang atap lebar, gunakan spandek KR-5 yang dilapisi **Insulasi Air Clad Kencana (Aluminium Foil Bubble)** di bawah atap agar tidak berisik dan tetap adem.\n\n3. 🏗️ **Rangka Kuda-Kuda Standar SNI**:\n   - Wajib menggunakan **Kanal C (C75 Kencana Truss)** tebal 0.75 mm (C75.75) baja High Tensile G550 SNI 8399:2017 & **Reng Asimetris Kencana** yang anti-rayap dan kokoh puluhan tahun.\n\n4. 🔨 **Rangka Plafon Kelas**:\n   - **Hollow Maxi Kencana (20x40 & 40x40 mm)** yang sangat lurus, presisi, tahan karat, dan anti-rayap seumur hidup.\n\nKakak lebih condong ke tampilan genteng metal pasir yang adem atau spandek bentang lebar untuk ruang kelasnya nih? 😊`,
      suggestions: ['Genteng Metal Pasir 🧱', 'Spandek KR-5 + Insulasi 🌧️', 'Buka Kalkulator Baja Ringan 🧮']
    }
  }

  const isDiscussingRuko = (
    /\b(ruko|rumah toko|rukan|toko|shophouse)\b/i.test(cleanLower) &&
    (/\b(atap|baja ringan|bangun|proyek|rekomendasi|rekomen|recomen|bagus|cocok|apa|buat|untuk)\b/i.test(cleanLower) ||
     /^(ruko|rumah toko|rukan|mau bangun ruko|bangun ruko|buat ruko|untuk ruko|proyek ruko)$/i.test(cleanLower))
  )

  if (isDiscussingRuko) {
    if (isEnglish) {
      return {
        reply: `Excellent! For **shophouse (ruko) construction**, key requirements include low-pitch roofs hidden behind front parapet facades, 100% leak-proof security, and fast-track upper floor decking. Here are Kencana's premier recommendations: 🏢✨\n\n1. 🥇 **Boltless Concealed Clip Roof (Ecoclip / Ecosnap)**:\n   - 🔒 **100% Leak-Proof**: Secured by hidden clips underneath sheets with ZERO screw penetrations on the roof surface. Eliminates rust and leakage risks on low-pitch roofs (effective from 3° pitch)!\n   - 📐 **Clean Architecture**: Perfectly complements modern commercial facades.\n\n2. 🥈 **Spandek KR-5 Corrugated Sheets**:\n   - 5 precision trapezoidal ribs with an anti-capillary gutter stopping water overflow during tropical rainstorms.\n\n3. 🏢 **Mezzanine / 2nd Floor Decking (Bondek Ecodeck 1000)**:\n   - Replaces wooden formwork, saves concrete volume up to 15%, and doubles pouring speed without dismantling timbers!\n\n4. 🏗️ **Roof Trusses**: **Kanal C (C75 Kencana Truss)** High Tensile G550 certified to SNI 8399:2017.\n\nWhat are the planned dimensions for your shophouse (e.g. 4x12 m, 5x15 m, or 6x12 m)? You can simulate the required materials directly in our Kencana Calculator! 🧮😊`,
        suggestions: ['Concealed Ecoclip 🔒', 'Bondek 2nd Floor Deck 🏢', 'Open Calculator 🧮']
      }
    }
    return {
      reply: `Mantap banget Kak! Untuk **pembangunan ruko (rumah toko)**, tantangan utamanya adalah atap yang umumnya bermodel miring landai tersembunyi di balik dinding parapet fasad depan, serta kebutuhan lantai 2 atau mezanin. Rekomendasi solusi terbaik dari Kencana: 🏢✨\n\n1. 🥇 **Atap Tanpa Baut Ecoclip / Ecosnap (Sistem Klip Tersembunyi)**:\n   - 🔒 **100% Bebas Bocor**: Sistem jepit klip tersembunyi di bawah atap TANPA sekrup tembus di atas permukaan atap. Menghilangkan risiko rembes pada atap kemiringan landai khas ruko (aman mulai sudut 3°).\n   - 📐 **Tampilan Sangat Clean**: Sangat serasi dengan fasad modern ruko komersial.\n\n2. 🥈 **Atap Spandek KR-5 Kencana**:\n   - 5 gelombang trapesium presisi dengan talang anti-kapiler pencegah air merembes di sambungan overlap saat hujan badai.\n\n3. 🏢 **Dak Mezanin / Lantai 2 Cor (Bondek Ecodeck 1000)**:\n   - Menggantikan bekisting triplek, menghemat volume cor beton hingga 15%, dan pengerjaan 2x lebih cepat tanpa perlu bongkar kayu!\n\n4. 🏗️ **Rangka Kuda-Kuda**: **Kanal C (C75 Kencana Truss)** High Tensile G550 SNI 8399:2017.\n\nBerapa perkiraan ukuran denah ruko yang mau dibangun (misal 4x12, 5x15, atau 6x12 m)? Kakak bisa langsung simulasikan kebutuhan materialnya di Kalkulator Kencana lho! 🧮😊`,
      suggestions: ['Atap Tanpa Baut Ecoclip 🔒', 'Bondek Lantai 2 Ecodeck 🏢', 'Buka Kalkulator Kencana 🧮']
    }
  }

  const isDiscussingGudang = (
    /\b(gudang|pabrik|warehouse|industrial|workshop|hangar)\b/i.test(cleanLower) &&
    (/\b(atap|baja ringan|bangun|proyek|rekomendasi|rekomen|recomen|bagus|cocok|apa|buat|untuk)\b/i.test(cleanLower) ||
     /^(gudang|pabrik|warehouse|mau bangun gudang|bangun gudang|buat gudang|untuk gudang|proyek gudang)$/i.test(cleanLower))
  )

  if (isDiscussingGudang) {
    if (isEnglish) {
      return {
        reply: `For **warehouse and factory projects**, the key essentials are wide structural spans, rapid installation, material overlap savings, and heat exhaust ventilation. Here are Kencana's top recommendations: 🏭✨\n\n1. 🥇 **Ecospan 1000 / Ecotrim 1060 Spandek Sheets**:\n   - Extra-wide effective coverage (1000 mm to 1060 mm), minimizing sheet overlaps, screw fasteners, and installation time.\n2. 🌪️ **Zero-Electricity Air Ventilation (Kencana Turbine Ventilator)**:\n   - Wind-driven rotary ventilator running 24/7 without electricity to extract hot air and moisture, keeping the warehouse floor cool.\n3. ❄️ **Thermal Insulation (Kencana Air Clad)**:\n   - Thick reflective foil bubble insulation under roofing sheets to deflect solar radiation.\n4. 🏗️ **Trusses**: **Kanal C (C75 & C100 Kencana Truss)** High Tensile G550.\n\nWhat are the planned width and length dimensions of your warehouse, Kak? 😊`,
        suggestions: ['Spandek Ecospan 1000 📐', 'Turbine Ventilator 🌪️', 'Open Calculator 🧮']
      }
    }
    return {
      reply: `Untuk **proyek gudang atau pabrik (industrial warehouse)**, kebutuhan utamanya adalah bentang atap lebar, kecepatan instalasi, efisiensi biaya material, dan sirkulasi udara bebas pengap. Rekomendasi juara dari Kencana: 🏭✨\n\n1. 🥇 **Atap Spandek Ecospan 1000 / Ecotrim 1060 Kencana**:\n   - Lebar efektif ekstra luas (1000 mm s/d 1060 mm), menghemat sambungan lembaran dan baut sekrup.\n2. 🌪️ **Sirkulasi Udara Bebas Pengap (Turbin Ventilator Kencana)**:\n   - Ventilasi putar otomatis yang beroperasi 24 jam memanfaatkan hembusan angin tanpa listrik, menjaga udara gudang tetap sejuk dan tidak lembap.\n3. ❄️ **Peredam Panas (Insulasi Air Clad Kencana)**:\n   - Aluminium foil bubble tebal untuk menolak radiasi panas seng di siang hari.\n4. 🏗️ **Rangka Kuda-Kuda Bentang Lebar**: **Kanal C (C75 & C100 Kencana Truss)** baja High Tensile G550 SNI.\n\nBerapa perkiraan bentang lebar x panjang gudang yang direncanakan Kak? 😊`,
      suggestions: ['Spandek Ecospan 1000 📐', 'Turbin Ventilator 🌪️', 'Buka Kalkulator Kencana 🧮']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.B DISKUSI KHUSUS TALANG AIR & SISTEM DRAINASE ATAP
  // Membahas Talang Jurai Galvalume Kencana, Talang Anti-Kapiler, dan Pencegahan Bocor/Limpasan
  // ─────────────────────────────────────────────
  const isDiscussingTalang = (
    /\b(talang|talang air|talang jurai|jurai dalam|jurai luar|drainase atap|saluran air atap|lelehan air|gutter|gutters|roof drainage)\b/i.test(cleanLower) ||
    (lower.includes('talang') && !lower.includes('petang'))
  )

  if (isDiscussingTalang) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! Regarding **gutters and roof drainage systems**, this is a critical aspect of roof engineering to prevent overflow, leaks, and water ingress into ceilings during tropical downpours. **KENCANA Indonesia** provides comprehensive solutions and technical guidance for gutters: 🌧️🏠\n\n1. 🥇 **KENCANA Valley Gutter (Talang Jurai Seng / Galvalume)**:\n   - **Material**: Fabricated from high-grade High Tensile Galvalume steel (Zinc-Aluminium alloy) conforming to SNI standards—rust-resistant and durable for decades without cracking or rotting.\n   - **Primary Function**: Installed along roof valley intersections (especially in Hip / Valley roofs) to channel heavy rainwater runoff smoothly into downspouts.\n   - **Superiority**: Laser-precision profile, high water volume capacity, and does not crack or sag under extreme weather.\n\n2. 🥈 **Anti-Capillary Overflow Grooves on Kencana Roof Sheets**:\n   - Kencana profile sheets such as **KR-3** and **KR-5** feature an engineered anti-capillary drainage channel along the sheet overlaps.\n   - This prevents rain blown by strong storm winds from creeping upward via capillary action.\n\n3. 🛠️ **3 Essential Installation Rules from Kencana Experts**:\n   - **Drainage Slope**: Ensure the gutter has a minimum 1% - 2% pitch towards downspouts so water discharges rapidly without stagnant pooling.\n   - **Fasteners & Sealant**: Fasten with authentic **Kencana SDS Ruspert Coated Screws** (with EPDM weatherproof rubber washers) and apply neutral-cure silicone sealant (acid-free) on overlap joints.\n   - **Catchment Sizing**: Ensure the valley gutter width is designed adequately for your roof's total catchment area to prevent storm overflow.\n\nWhat type of roof design are you planning (Hip roof with valley gutters, Gable roof, or parapet box gutter), Kak? MiCan would love to help you find the best specs! 😊\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Consult Kencana Technical Desk via WhatsApp](https://wa.me/6281131158000)\n- 🧮 [Open Lightweight Steel Calculator](/kalkulator-kencana)`,
        suggestions: ['Valley Gutter Specs 📖', 'Consult Technical Desk 💬', 'Calculate Roof Materials 🧮']
      }
    }
    return {
      reply: `Halo Kak! Soal **konsultasi talang dan sistem drainase atap**, ini aspek yang sangat krusial agar bangunan bebas dari rembesan, plafon jebol, dan luapan air saat hujan deras atau badai. **KENCANA Indonesia** memiliki solusi produk serta panduan teknis lengkap seputar talang: 🌧️🏠\n\n1. 🥇 **Talang Jurai Kencana (Talang Galvalume / Seng Ber-SNI)**:\n   - **Material**: Terbuat dari plat baja lapis Zinc-Aluminium (Galvalume) mutu tinggi yang sangat tahan karat, tidak mudah keropos, dan tahan panas puluhan tahun.\n   - **Fungsi Utama**: Dipasang pada lembah pertemuan dua bidang atap (khas atap model Limasan / Perisai / Jurai Dalam) untuk menampung debit air hujan deras dan mengalirkannya ke pipa pembuangan.\n   - **Kelebihan**: Tekukan presisi pabrik, daya tampung air debit tinggi, kokoh saat terkena beban air hujan lebat, dan tidak lapuk seperti talang plastik/karet.\n\n2. 🥈 **Fitur Talang Anti-Kapiler pada Penutup Atap Kencana**:\n   - Pada atap lembaran Kencana seperti **KR-3** dan **KR-5**, terdapat alur talang mikro anti-kapiler di sisi sambungan tumpangan (overlapping).\n   - Fitur ini mencegah air hujan badai merambat naik akibat gaya kapilaritas saat tertiup angin kencang.\n\n3. 🛠️ **3 Tips Teknis Pemasangan Talang dari Ahlinya Kencana**:\n   - **Kemiringan (Slope)**: Pastikan dasar talang memiliki kemiringan minimal 1% - 2% ke arah corong pembuangan agar air langsung tuntas dan tidak ada air menggenang (genangan memicu karat & sarang nyamuk).\n   - **Baut & Sealant**: Wajib gunakan sekrup **SDS Kencana Ruspert Coating** dengan ring karet EPDM kedap air, serta berikan sealant silikon netral (bebas asam asetat) pada tiap sambungan overlap talang.\n   - **Kapasitas Lebar Jurai**: Pastikan lebar bukaan talang jurai cukup luas sesuai luas bidang tangkapan atap agar tidak terjadi luapan saat puncak debit hujan.\n\nKira-kira konsep atap Kakak model apa nih (atap limasan dengan jurai lembah, atap pelana, atau talang dak samping ruko/rumah)? MiCan siap bantu konsultasi lebih dalam! 😊\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Konsultasi Tim Teknis Kencana via WhatsApp](https://wa.me/6281131158000)\n- 🧮 [Buka Kalkulator Baja Ringan](/kalkulator-kencana)`,
      suggestions: ['Lihat Spesifikasi Talang 📖', 'Konsultasi Tim Teknis WA 💬', 'Buka Kalkulator Atap 🧮']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.C DISKUSI KHUSUS NOK / BUBUNGAN & FLASHING
  // ─────────────────────────────────────────────
  const isDiscussingNok = (
    /\b(nok|bubungan|ridge cap|c-roll|nok bulat|nok segitiga|flashing|lisplang|penutup bubungan)\b/i.test(cleanLower)
  )

  if (isDiscussingNok) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! For **ridge caps (nok) and flashing profiles**, **KENCANA** produces factory-pressed Galvalume ridge accessories engineered to eliminate rainwater ingress along peak roof crests: 🏠✨\n\n1. 📐 **Nok C-Roll (Roll Ridge Cap)**: Flexible curved ridge capping with corrugated crest match, ideal for spandek and metal tile ridge lines.\n2. 🔺 **Nok Bulat & Nok Segitiga**: Classic semi-circular and 3-fold triangular ridge caps for gable and hip ridges.\n3. 🛡️ **Flashing & Apron Cover**: Custom zinc/galvalume flashing strips bridging the wall-to-roof joints to stop wall seepage.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Ridge Cap Specs 📖', 'View Product Catalog 📖', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! Untuk **nok (bubungan atap), flashing, dan lisplang**, **KENCANA** memproduksi aksesoris berbahan baja Galvalume presisi tinggi untuk menutup celah pertemuan puncak atap agar 100% bebas bocor dan tampil rapi: 🏠✨\n\n1. 📐 **Nok C-Roll (Nok Roll Kencana)**: Bubungan fleksibel berprofil gelombang yang menempel rapat pada puncak atap spandek maupun genteng metal.\n2. 🔺 **Nok Segitiga & Nok Bulat**: Profil bubungan klasik segitiga dan setengah lingkaran yang kokoh, rapi, dan tahan angin kencang.\n3. 🛡️ **Flashing Dinding / Flashing Sudut**: Plat penutup celah antara bidang atap dan dinding parapet agar air hujan tidak merembes ke celah tembok.\n\nSemua aksesoris nok Kencana dibuat dari bahan Zinc-Aluminium tahan karat berstandar SNI. Kakak sedang butuh nok untuk atap genteng metal atau atap spandek nih? 😊\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Katalog Nok 📖', 'Konsultasi Tim Teknis WA 💬', 'Buka Kalkulator Atap 🧮']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.D DISKUSI KHUSUS BAUT SDS & AKSESORIS RUSPERT
  // ─────────────────────────────────────────────
  const isDiscussingFasteners = (
    /\b(baut|sekrup|sds|fastener|screw|ruspert|epdm|wafer head|sekrup atap|sekrup truss)\b/i.test(cleanLower)
  )

  if (isDiscussingFasteners) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! For roof framing and cladding fasteners, **KENCANA Self-Drilling Screws (SDS)** provide ultimate structural holding power and corrosion defense: 🔩🛡️\n\n1. 🌟 **Ruspert 1000-Hour SST Coating**: Tested against 1,000 hours of continuous salt-spray corrosion tests—lasting far longer than standard zinc-plated screws without rust bleeding.\n2. 🌧️ **EPDM Weatherproof Washer**: High-grade synthetic rubber gasket that won't crack or deteriorate under tropical baking sun, sealing screw holes 100% against rain leaks.\n3. 🔨 **Hex Head & Wafer Head**: Hex Head (12x25, 12x50, 12x65 mm) for roof sheet fastening, and Wafer Head (10x16, 10x19 mm) for truss & batten framing.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Fastener Specs 🔩', 'View Product Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Halo Kak! Soal **baut sekrup SDS (Self Drilling Screw)**, ini komponen kecil tapi paling menentukan keamanan dan ketahanan atap agar tidak mudah lepas atau karatan: 🔩🛡️\n\n1. 🌟 **Lapisan Anti-Karat Ruspert Coating (1000 Jam SST)**:\n   - Baut SDS Kencana dilapisi teknologi Ruspert coating yang telah lolos uji ketahanan korosi kabut garam selama 1.000 Jam (*Salt Spray Test*). Jauh lebih tahan karat dibandingkan sekrup kuning/putih biasa yang cepat berkarat dan memicu korosi pada lembaran atap.\n2. 🌧️ **Ring Karet EPDM Asli (Weatherproof)**:\n   - Dilengkapi cincin karet EPDM berkualitas tinggi yang tidak getas atau retak meski terpapar terik matahari dan hujan bertahun-tahun, menjaga lubang sekrup 100% kedap air tanpa rembes.\n3. 🔨 **Varian Ukuran Lengkap**:\n   - **Hex Head** (10x19, 12x25, 12x50, 12x65 mm) untuk pemasangan lembaran atap ke reng/gording.\n   - **Truss Screw Wafer Head** (10x16 mm) untuk perakitan kuda-kuda rangka Kanal C dan Reng.\n\nPastikan selalu memakai SDS Kencana original untuk proyek Kakak yaa! 😊\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spesifikasi SDS 🔩', 'Konsultasi Tim Teknis WA 💬', 'Buka Katalog Resmi 📖']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.E DISKUSI KHUSUS GREENHOUSE & SPRING CLIP
  // ─────────────────────────────────────────────
  const isDiscussingSpringClip = (
    /\b(spring clip|springclip|spring wire|kawat zigzag|kawat zig-zag|greenhouse|green house|rumah kaca|penjepit plastik uv|plastik uv|paranet|shading net|rel spring clip)\b/i.test(cleanLower)
  )

  if (isDiscussingSpringClip) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! **KENCANA Spring Clip** is a specialized product from our **Greenhouse Framing Category**: 🌿🌱\n\n1. 🔍 **What is Spring Clip?**\n   - Spring Clip is an auxiliary locking tool used to securely fasten and clamp **UV Plastic Film** or **Shading Nets (Paranet)** onto greenhouse frames neatly and tightly.\n\n2. 🔩 **Components & Specifications**:\n   - **Spring Clip Rail Channel**: Fabricated from galvanized high-tensile steel (Zinium® G300/G550 SNI 4096:2017) with dimensions 30 mm width, 11 mm height, and 0.35 - 0.50 mm thickness. Fastened to greenhouse posts or purlin curves every 30-50 cm with drilling screws.\n   - **Spring Wire (Zig-Zag Wire)**: Resilient, flexible steel spring wire inserted into the rail channel to lock the plastic film in place.\n\n3. 🌟 **Key Advantages**:\n   - 🛡️ **Zero Film Damage / No Tearing**: Precision clamping eliminates screw hole punctures, preventing tears and extending UV film life for years.\n   - 💨 **Storm-Proof Holding Power**: Grips uniformly against heavy gale-force winds.\n   - 🛠️ **Effortless Maintenance**: The zig-zag wire can be easily removed and reinstalled when replacing plastic or shading nets without damaging the framing.\n\nAre you planning a greenhouse project for horticulture, nursery, or vegetable farming, Kak? MiCan is ready to assist with framing and clip quantities! 😊\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Consult Kencana Technical Desk via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Greenhouse Specs 🌿', 'Consult Technical WA 💬', 'View Product Catalog 📖']
      }
    }
    return {
      reply: `Halo Kak! **Spring Clip KENCANA** adalah produk spesialis resmi dari kategori **Kerangka Green House (Greenhouse Frames)** Kencana: 🌿🌱\n\n1. 🔍 **Apa Itu Spring Clip?**\n   - Spring Clip hadir sebagai alat bantu utama untuk memasang dan mengunci lembaran **Plastik UV** atau **Paranet (Shading Net)** pada kerangka greenhouse secara rapi, kuat, kencang, dan presisi.\n\n2. 🔩 **Komponen & Dimensi Spring Clip Kencana**:\n   - **Profil Rel Spring Clip (Channel)**: Terbuat dari plat baja lapis galvanis (Zinium® G300/G550 SNI 4096:2017) berukuran lebar 30 mm, tinggi 11 mm, dan tebal 0.35–0.50 mm. Rel ini dipasang pada tiang atau lengkungan gording greenhouse menggunakan drilling screw setiap 30–50 cm.\n   - **Kawat Spring Wire (Kawat Zig-Zag)**: Kawat baja lentur elastis berbentuk zig-zag khusus yang dimasukkan ke dalam rel untuk menjepit plastik UV.\n\n3. 🌟 **Keunggulan Utama**:\n   - 🛡️ **Plastik UV Tidak Rusak / Bebas Lubang Baut**: Metode kuncian jepit memastikan plastik UV tidak perlu dilubangi sekrup, sehingga lembaran plastik tidak mudah sobek dan awet bertahun-tahun.\n   - 💨 **Cengkraman Lebih Kuat**: Menjepit lembaran secara merata sehingga sangat kokoh menahan terpaan angin kencang.\n   - 🛠️ **Pemasangan & Penggantian Sangat Praktis**: Jika suatu saat ingin mengganti plastik UV atau paranet, kawat zig-zag tinggal dilepas tanpa merusak rangka maupun lembaran plastiknya.\n\nKakak sedang merencanakan pembangunan greenhouse untuk perkebunan atau budidaya tanaman apa nih? MiCan siap bantu info kebutuhan rangka dan aksesorisnya! 😊\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek Greenhouse 🌿', 'Konsultasi Tim Teknis WA 💬', 'Buka Katalog Resmi Kencana 📖']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.F DISKUSI KHUSUS PIPA HOLLOW GALVANIS (STRUKTURAL VS PLAFON)
  // ─────────────────────────────────────────────
  const isDiscussingHollowGalvanis = (
    /\b(hollow galvanis|pipa hollow|hollow pipa|pipa kotak|pipa besi|pipa pagar|hollow kanopi|pipa galvanis|hollow konstruksi|hollow struktural)\b/i.test(cleanLower)
  )

  if (isDiscussingHollowGalvanis) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! Regarding **KENCANA Galvanized Hollow Pipes**, please note the key distinction between **Structural Galvanized Hollow Pipes** and **Ceiling Hollow**: 🏠🛠️\n\n1. 🥇 **KENCANA Structural Galvanized Hollow Pipe (Square & Rectangular)**:\n   - **Base Material & Coating**: Structural steel coated with a heavy hot-dip/pre-galvanized zinc protective layer for optimal outdoor atmospheric corrosion resistance.\n   - **Geometry & Corners**: Clean 90° squared corners, true-to-spec wall thickness, and precise laser straightness.\n   - **Primary Applications**: Carport & garage canopy frameworks, minimalist fencing, gates, stair railings, and decorative exterior trellises.\n   - **Superiority**: Easy weldability, high rigidity against impact, and conforming strictly to SNI standards (*"Kualitas Pasti, Tidak Tipu-Tipu"*).\n\n2. 🥈 **Difference with Ceiling Hollow (Maxi Galvalume Hollow)**:\n   - For **interior suspended gypsum/PVC ceilings and wall partitions**, Kencana produces **Hollow Maxi (20x40 mm & 40x40 mm)** made of Galvalume alloy—ultra-lightweight, laser straight, termite-proof, with genuine embossed Kencana branding.\n\nWhat are you planning to construct with galvanized hollow pipes (canopy, fence, gate, or other frameworks), Kak? MiCan is ready to assist with sizing! 😊\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Hollow Pipe Specs 📐', 'View Product Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Halo Kak! Terkait **Pipa Hollow Galvanis KENCANA**, ini penjelasan lengkap perbedaannya antara **Pipa Hollow Galvanis Struktural** dan **Hollow Plafon**: 🏠🛠️\n\n1. 🥇 **Pipa Hollow Galvanis Kencana (Struktural & Eksterior)**:\n   - **Bahan & Lapisan**: Baja struktural yang dilapisi lapisan zinc pelindung (galvanis) tebal untuk ketahanan korosi optimal terhadap cuaca luar ruangan (*outdoor*).\n   - **Bentuk & Presisi**: Penampang kotak persegi dan persegi panjang dengan sudut siku 90° yang rapi, lurus presisi tanpa puntiran, dan ketebalan terjamin SNI.\n   - **Aplikasi Utama**: Rangka kanopi carport & garasi, pagar minimalis, pintu gerbang, railing tangga, tralis pengaman, dan tiang rangka outdoor.\n   - **Keunggulan**: Mudah dilas (*welding*), cengkraman baut kuat, kokoh menahan beban benturan, dan tahan karat bertahun-tahun.\n\n2. 🥈 **Bedanya dengan Hollow Plafon (Hollow Maxi Galvalum)**:\n   - Jika untuk **rangka penggantung plafon gypsum/PVC atau partisi dinding dalam rumah**, Kencana memproduksi **Hollow Maxi (20x40 mm & 40x40 mm)** berbahan Galvalume yang lebih ringan, lurus presisi tanpa lendutan, anti rayap, dan berembos logo Kencana Original.\n\nKakak sedang merencanakan hollow galvanis untuk proyek apa nih (kanopi carport, pagar, atau lainnya)? MiCan siap bantu rekomendasikan ukuran dan ketebalannya! 😊\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek Hollow Galvanis 📐', 'Buka Katalog Resmi 📖', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.G DISKUSI KHUSUS END STOP (PENUTUP FLOODECK BONDEK)
  // ─────────────────────────────────────────────
  const isDiscussingEndStop = (
    /\b(end stop|endstop|penutup bondek|tutup bondek|penutup floordeck|tutup floordeck|penutup cor bondek)\b/i.test(cleanLower)
  )

  if (isDiscussingEndStop) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! **KENCANA End Stop** is an essential structural deck accessory for composite concrete slab casting: 🏢🧱\n\n1. 🔍 **Primary Function**:\n   - Installed at the cut ends of **Floordeck / Bondek sheets (Ecodeck 1000 / KF 620)** as a barrier dam to prevent wet concrete slurry from overflowing out of the flutes during 2nd floor concrete pouring.\n2. 🌟 **Advantages**:\n   - **Material**: Fabricated from high-tensile Zinium® G550 steel resisting fresh concrete slurry pressure.\n   - **Clean & Accurate Edges**: Leaves slab edges straight, vertical, and neat without requiring wooden side formwork.\n   - **Fast Fastening**: Quickly secured to floordeck ribs with self-drilling screws.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['End Stop Specs 🏢', 'Floordeck Ecodeck 1000 🧱', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! **End Stop KENCANA** adalah komponen aksesoris dek struktural khusus untuk pengecoran plat lantai bertingkat: 🏢🧱\n\n1. 🔍 **Fungsi Utama End Stop**:\n   - Dipasang pada kedua ujung potongan lembaran **Floordeck / Bondek (Ecodeck 1000 / KF 620)** sebagai pelat bendungan penahan agar adukan semen cor beton basah tidak tumpah atau meluber keluar dari celah gelombang bondek saat pengecoran lantai 2.\n2. 🌟 **Keunggulan End Stop Kencana**:\n   - **Material Berkualitas**: Dibuat dari plat baja Zinium® G550 yang kuat menahan tekanan adukan beton segar.\n   - **Hasil Cor Rapi & Presisi**: Sisi ujung pelat lantai cor menjadi rata, tegak, dan rapi tanpa perlu bekisting kayu tambahan di ujung gelombang.\n   - **Pemasangan Cepat**: Cukup dipasang dan disekrup ke bibir gelombang floordeck.\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek End Stop 🏢', 'Bondek Ecodeck 1000 🧱', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.H DISKUSI KHUSUS WIRE MESH (TULANGAN COR U-50)
  // ─────────────────────────────────────────────
  const isDiscussingWireMesh = (
    /\b(wire mesh|wiremesh|tulangan cor|besi jaring|besi anyam|kawat las cor|m4|m5|m6|m7|m8|m9|m10|u-50|u50)\b/i.test(cleanLower) &&
    !/\b(spandek|genteng|kanal)\b/i.test(cleanLower)
  )

  if (isDiscussingWireMesh) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! **KENCANA Wire Mesh** is high-strength welded wire reinforcement fabric (*U-50*) for structural concrete slabs: 🏗️🏢\n\n1. 🔍 **Specifications & Steel Quality**:\n   - High characteristic yield strength **U-50** (tensile strength up to 5000 kg/cm²), significantly stronger than plain mild rebar.\n   - Precision factory electrical resistance welding with **150 x 150 mm** square grid spacing.\n   - Wire diameter variants: M4, M5, M6, M7, M8, M9, up to M10 (in flat sheets 2.1 x 5.4 m or continuous rolls).\n\n2. 🌟 **Ideal Pairing with Bondek Ecodeck 1000**:\n   - Laid directly above floordeck sheets as composite reinforcement against shrinkage and negative bending moments.\n   - **Saves Up to 50% Installation Time**: Eliminates the laborious manual bar tying with wire on job sites—simply lay down the mesh sheets and pour!\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Wire Mesh Specs 🏗️', 'Floordeck Ecodeck 1000 🏢', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! **Wire Mesh KENCANA** adalah jaring tulangan baja las mutu tinggi (*welded wire fabric*) untuk memperkuat struktur plat cor lantai beton: 🏗️🏢\n\n1. 🔍 **Spesifikasi & Mutu Baja**:\n   - Menggunakan kawat baja bertegangan leleh karakteristik tinggi **U-50** (kuat tarik hingga 5000 kg/cm²), jauh lebih kuat dan konsisten dibanding besi beton rakitan manual.\n   - Anyaman kotak presisi pabrik berjarak **150 x 150 mm** dengan pengelasan listrik otomatis (*electrical resistance welding*).\n   - Varian diameter: M4, M5, M6, M7, M8, M9, hingga M10 (dalam lembaran sheet 2.1 x 5.4 meter atau gulungan roll).\n\n2. 🌟 **Pasangan Wajib Bondek Ecodeck 1000**:\n   - Dihamparkan di atas floordeck sebagai tulangan susut dan tulangan lentur plat cor lantai 2.\n   - **Hemat Waktu Kerja hingga 50%**: Tidak perlu merakit dan mengikat besi satu per satu dengan kawat bendrat—cukup gelar lembaran wire mesh dan siap dicor!\n   - Selimut beton lebih seragam dan posisi tulangan terjamin stabil saat diinjak pekerja.\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek Wire Mesh 🏗️', 'Bondek Ecodeck 1000 🏢', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.I DISKUSI KHUSUS CEILING 3D (PLAFON METAL MOTIF KAYU)
  // ─────────────────────────────────────────────
  const isDiscussingCeiling3D = (
    /\b(ceiling 3d|plafon 3d|ceiling 3d pu|plafon motif kayu|plafon dekoratif|panel plafon 3d)\b/i.test(cleanLower)
  )

  if (isDiscussingCeiling3D) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! **KENCANA Ceiling 3D** is a luxurious architectural decorative metal ceiling panel with realistic natural wood-grain embossing: 🪵✨\n\n1. 🔍 **Key Features**:\n   - **Natural 3D Wood Aesthetics**: Metal panels embossed with authentic wood textures (widths 150 mm & 200 mm), imparting the warmth of solid timber.\n   - **100% Termite & Rot Proof**: Made of high-grade Galvalume steel, eliminating rot and termite worries for a lifetime.\n   - **Fire-Resistant (Non-Combustible)**: Does not propagate fire, ensuring safety for homes, villas, hotels, and executive offices.\n   - **Zero Maintenance & No Painting Needed**: Colors endure for decades without periodic repainting, with neat concealed interlocking joints.\n\n2. 🌟 **Ceiling 3D PU Variant**:\n   - Backed with a Polyurethane (PU) foam insulation core for premium heat dampening and acoustic comfort!\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Ceiling 3D Specs 🪵', 'View Product Catalog 📖', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! **Ceiling 3D KENCANA** adalah produk penutup plafon dekoratif metal mewah bermotif embos serat kayu alami 3D: 🪵✨\n\n1. 🔍 **Keunggulan Ceiling 3D Kencana**:\n   - **Estetika Kayu Alami Mewah**: Panel metal berembos tekstur serat kayu alami 3D (lebar 150 mm & 200 mm) yang menghadirkan nuansa hangat dan mewah seperti kayu solid asli.\n   - **100% Anti Rayap & Anti Lapuk**: Terbuat dari baja Galvalume berkualitas tinggi, bebas resiko lapuk karena rembesan air atau dimakan rayap seumur hidup.\n   - **Tahan Api (Non-Combustible)**: Tidak merambatkan api, sangat aman untuk interior rumah tinggal, hotel, villa, dan kantor modern.\n   - **Bebas Perawatan & Tanpa Pengecatan Ulang**: Warnanya awet puluhan tahun, tidak perlu dicat ulang, dan sambungan interlocking tersembunyi sangat rapi.\n\n2. 🌟 **Tersedia Varian Ceiling 3D PU**:\n   - Dilengkapi lapisan busa Polyurethane (PU) di bagian belakang panel untuk peredam panas matahari dan kedap suara ruangan ekstra sejuk dan hening!\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek Ceiling 3D 🪵', 'Buka Katalog Resmi 📖', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.J DISKUSI KHUSUS PARA-PARA & PARA-PARA ROCKY
  // ─────────────────────────────────────────────
  const isDiscussingParaPara = (
    /\b(para-para|parapara|para para|kisi-kisi kanopi|kisi kisi kanopi|sun shading|kisi kanopi|louvre kanopi)\b/i.test(cleanLower)
  )

  if (isDiscussingParaPara) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! **KENCANA Para-Para** is a multi-purpose architectural louvre system for canopies, sun shading, and modern exterior facade walls: ☀️🏠\n\n1. 🔍 **Functions & Benefits**:\n   - **Sun Shading & Airflow**: Shields spaces from intense direct solar glare while letting refreshing breezes circulate freely.\n   - **Modern Contemporary Aesthetics**: Clean linear louvered profiles favored by architects for tropical minimalist residences.\n   - **Rust & Termite Proof**: Engineered from weather-resistant Zincalume steel.\n   - **Para-Para Rocky Variant**: Finished with natural volcanic stone chips (sandy texture) for earthy natural beauty and added acoustic dampening.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Para-Para Specs ☀️', 'View Product Catalog 📖', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! **Para-Para KENCANA** adalah kisi-kisi arsitektural multifungsi untuk kanopi, atap peneduh (*sun shading*), dan dinding dekoratif fasad eksterior modern: ☀️🏠\n\n1. 🔍 **Fungsi & Keunggulan Para-Para Kencana**:\n   - **Peneduh Cahaya & Sirkulasi Udara**: Berfungsi sebagai peneduh dari terik sinar matahari (*sun screen*) sekaligus mengalirkan sirkulasi udara alami ke teras atau teras kanopi.\n   - **Estetika Fasad Modern Minimalis**: Desain kisi-kisi garis lurus tegas yang sangat digemari arsitek untuk rumah tropis kontemporer.\n   - **Anti Rayap & Anti Karat**: Terbuat dari baja lapis Zincalume tahan cuaca ekstrem.\n   - **Tersedia Varian Para-Para Rocky**: Dilapisi batuan alam vulkanik (tekstur berpasir) untuk nuansa alami dan peredam panas ekstra.\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek Para-Para ☀️', 'Buka Katalog Resmi 📖', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.K DISKUSI KHUSUS METAL STUD & U RUNNER (PARTISI DINDING)
  // ─────────────────────────────────────────────
  const isDiscussingPartisi = (
    /\b(metal stud|u runner|stud|u-runner|partisi dinding|rangka gypsum dinding|rangka partisi)\b/i.test(cleanLower)
  )

  if (isDiscussingPartisi) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! **KENCANA Metal Stud & U Runner** is a lightweight steel framing system for interior drywall partitions: 🏢🧱\n\n1. 🔍 **Components**:\n   - **Metal Stud (Vertical Post)**: C-shaped vertical stud with punch-out service holes for electrical conduits/plumbing and knurled flanges to prevent screw slip.\n   - **U Runner (Horizontal Track)**: U-shaped floor and ceiling track holding the vertical Metal Studs in place.\n2. 🌟 **Benefits**:\n   - 100% Termite-proof, non-combustible fire-resistant, exceptionally lightweight (does not load slab foundations), and assembles 3x faster than brick masonry.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Partition Specs 🏢', 'Ceiling Hollow Specs 📐', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! **Metal Stud & U Runner KENCANA** adalah sistem rangka baja ringan untuk dinding partisi dalam ruangan (penyekat ruangan gypsum / kalsiboard): 🏢🧱\n\n1. 🔍 **Komponen Utama**:\n   - **Metal Stud (Tiang Vertikal)**: Balok huruf "C" tegak dengan lubang jalur instalasi pipa kabel listrik/plumbing serta rusuk knurling anti selip sekrup.\n   - **U Runner (Rel Horizontal)**: Profil huruf "U" sebagai bantalan rel bawah di lantai dan rel atas di plafon tempat kedudukan tiang Metal Stud.\n2. 🌟 **Keunggulan**:\n   - 100% Anti rayap, tahan api (tidak merambatkan api), sangat ringan sehingga tidak membebani struktur lantai, dan pemasangan dinding partisi jauh lebih cepat serta rapi dibanding dinding bata konvensional.\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek Partisi 🏢', 'Buka Katalog Resmi 📖', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.L DISKUSI KHUSUS METAL FURRING (FURING PLAFON) & SHADOW LINE
  // ─────────────────────────────────────────────
  const isDiscussingFuringOrShadowLine = (
    /\b(furing|metal furring|furring|plafon gantung|drop ceiling|concealed grid|shadow line|shadowline|wall angle|siku dinding|tali air plafon)\b/i.test(cleanLower)
  )

  if (isDiscussingFuringOrShadowLine) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! For concealed suspended ceilings and edge architectural detailing, **KENCANA** manufactures:\n\n1. 🔨 **Metal Furring System (Furing Plafon)**: Top hat furring channels, main channels, and suspension brackets for flat seamless ceilings and architectural drop ceilings.\n2. 📐 **Shadow Line Profile**: Creates a clean 10-15 mm recessed shadow gap between ceiling boards and walls for modern minimalist aesthetics.\n3. 📐 **Wall Angle**: 20x20 mm galvanized perimeter angle supporting ceiling sheet edges against surrounding walls.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Furring Specs 🔨', 'View Product Catalog 📖', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! Untuk sistem plafon gantung tersembunyi dan lis tepi arsitektural, **KENCANA** memproduksi:\n\n1. 🔨 **Metal Furring System (Furing Plafon)**:\n   - Rangka plafon gantung tersembunyi (*concealed grid*) yang terdiri dari Furring Channel (profil topi), Main Channel, serta kawat penggantung.\n   - Sangat cocok untuk plafon rata mulus (*seamless*) dan plafon bertingkat / drop ceiling tanpa sambungan rangka terlihat.\n2. 📐 **Shadow Line Kencana**:\n   - Profil lis bayangan tepi plafon yang menciptakan celah bayangan (*tali air*) selebar 1–1.5 cm di antara plafon gypsum dan dinding tembok untuk estetika minimalis modern.\n3. 📐 **Wall Angle Kencana**:\n   - Profil siku baja Galvalume 20x20 mm penumpu tepi lembaran plafon pada dinding keliling ruangan.\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek Furing 🔨', 'Buka Katalog Resmi 📖', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.M DISKUSI KHUSUS AIRCLAD & LOUVRE
  // ─────────────────────────────────────────────
  const isDiscussingAirCladOrLouvre = (
    /\b(airclad|air clad|cladding ventilasi|dinding ventilasi|louvre|jalusi|kisi ventilasi|sirkulasi alami)\b/i.test(cleanLower)
  )

  if (isDiscussingAirCladOrLouvre) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! For natural ventilation and facade weather protection, **KENCANA** offers:\n\n1. 💨 **AirClad (Ventilated Metal Cladding)**: Exterior metal wall panels with engineered directional vents allowing facades to "breathe"—discharging heat and moisture while preventing rain splash.\n2. 🌬️ **Louvre Kencana**: Architectural metal louvres capturing refreshing natural cross-ventilation while shielding interiors from heavy rainwater ingress.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['AirClad & Louvre Specs 💨', 'View Product Catalog 📖', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! Untuk ventilasi alami dan perlindungan fasad bangunan, **KENCANA** menyediakan solusi:\n\n1. 💨 **AirClad (Dinding Metal Ventilasi)**:\n   - Panel dinding luar berbahan baja lapis Zinc-Aluminium dengan kisi ventilasi terarah yang memungkinkan dinding fasad gedung "bernapas".\n   - Membuang udara panas dan kelembapan di dalam gedung tanpa membiarkan air hujan tampias ke dalam ruangan.\n2. 🌬️ **Louvre Kencana (Jalusi Ventilasi Metal)**:\n   - Sirip jalusi metal penangkap hembusan angin alami agar ruangan tetap sejuk dan segar tanpa boros listrik AC, serta dirancang khusus untuk meminimalkan tampias air hujan lebat.\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek AirClad & Louvre 💨', 'Buka Katalog Resmi 📖', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.N DISKUSI KHUSUS PINTU KENCANA (RUANGAN & KAMAR MANDI)
  // ─────────────────────────────────────────────
  const isDiscussingPintu = (
    /\b(pintu|pintu ruangan|pintu kamar mandi|celeste|fuerte|calisto|sentinel|esencia|cova|brisa|frosta|serra|velva|pintu baja|pintu kencana|door|doors)\b/i.test(cleanLower)
  )

  if (isDiscussingPintu) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! **KENCANA Steel Doors** deliver superior durability, termite defense, and lifetime living comfort: 🚪✨\n\n1. 🥇 **KENCANA Interior Doors (Pintu Ruangan)**:\n   - **Models**: Celeste, Fuerte, Calisto, Sentinel, Esencia, Cova.\n   - **Material**: Zincalume coated steel finished with premium powder-coated wood-grain motifs.\n   - **Advantages**: 100% Termite-proof, dimensionally stable (no weather expansion/jamming), acoustic rubber seals, and comes complete with steel frame and luxury stainless steel handles.\n\n2. 🥈 **KENCANA Bathroom Doors (Pintu Kamar Mandi)**:\n   - **Models**: Brisa, Frosta, Serra, Velva, Serra S, Velva S.\n   - **Advantages**: 100% Waterproof, mold-proof, non-rotting, and rust-resistant in humid bathroom environments.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Door Models & Specs 🚪', 'View Product Catalog 📖', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! **Pintu KENCANA** diproduksi dengan material baja berkualitas tinggi sebagai solusi pintu modern yang awet seumur hidup: 🚪✨\n\n1. 🥇 **Pintu Ruangan Baja Ringan Kencana**:\n   - **Pilihan Varian**: Celeste, Fuerte, Calisto, Sentinel, Esencia, Cova.\n   - **Bahan**: Baja lapis Zincalume dengan finishing powder coating bermotif urat kayu alami modern yang elegan.\n   - **Keunggulan**: 100% Anti rayap seumur hidup, tidak memuai/menyusut akibat cuaca (bebas seret/macet), kedap suara dengan bantalan karet peredam keliling, dan sudah satu set lengkap dengan kusen baja presisi serta handle stainless steel mewah.\n\n2. 🥈 **Pintu Kamar Mandi Kencana**:\n   - **Pilihan Varian**: Brisa, Frosta, Serra, Velva, Serra S, Velva S.\n   - **Keunggulan**: 100% Tahan air, anti jamur, anti lapuk, dan tahan kelembapan tinggi kamar mandi tanpa khawatir keropos seumur hidup.\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Varian Pintu 🚪', 'Buka Katalog Resmi 📖', 'Hubungi Tim Teknis WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.0.O DISKUSI KHUSUS ATAP uPVC, FIBER LUX, LENGKUNG, & ROLL ON SITE
  // ─────────────────────────────────────────────
  const isDiscussingSpecialRoofing = (
    /\b(upvc|fiber lux|fiberlux|skylight|atap lengkung|lengkung flora|roll on site|ros|ros elevator|kanalum|cnp hitam|purlin|wide flange|besi wf|peb|trimlock)\b/i.test(cleanLower)
  )

  if (isDiscussingSpecialRoofing) {
    if (isEnglish) {
      return {
        reply: `Hello Kak! For specialized industrial roofing and heavy structural framing, **KENCANA** provides: 🏭✨\n\n1. ☀️ **uPVC Roofing & Fiber Lux Skylight**: Chemical-resistant insulated uPVC sheets and translucent fiberglass skylight sheets for daytime natural lighting.\n2. 🏟️ **Curved Roofing (Lengkung Flora)**: Factory roll-crimped corrugated sheets without mid-span joints for canopies, domes, and hangars.\n3. 🚚 **Roll on Site (ROS) & ROS Elevator**: On-site rollforming technology producing single continuous sheets (20m, 50m+) right at the roof level—100% seamless and zero end-lap leaks!\n4. 🏗️ **Purlin Channels (Kanalum AZ100 & Black CNP)** & **Wide Flange (WF) / PEB Systems** for heavy industrial warehouses.\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Specialized Roofing Specs 🏭', 'View Product Catalog 📖', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Halo Kak! Untuk atap spesialis pergudangan/industri dan struktur baja berat, **KENCANA** memiliki solusi terintegrasi: 🏭✨\n\n1. ☀️ **Atap uPVC & Fiber Lux Skylight**:\n   - **uPVC Kencana**: Tahan uap kimia asam/garam, meredam panas dan suara hujan lebat.\n   - **Fiber Lux**: Lembaran atap tembus cahaya serat kaca untuk penerangan alami siang hari di pabrik/gudang tanpa boros listrik.\n2. 🏟️ **Atap Lengkung (Lengkung Flora)**:\n   - Atap gelombang yang dilengkungkan dengan mesin presisi di pabrik tanpa sambungan untuk kubah, kanopi lengkung, dan hanggar.\n3. 🚚 **Roll on Site (ROS) & ROS Elevator**:\n   - Mesin rollforming dibawa langsung ke proyek untuk mencetak atap puluhan meter tanpa sambungan sama sekali. ROS Elevator bahkan mengangkat mesin ke ketinggian atap gedung!\n4. 🏗️ **Kanal Purlin (Kanalum AZ100 & CNP Hitam)** serta **Besi Wide Flange (WF) & PEB System** untuk konstruksi gudang bentang lebar.\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 💬 [Hubungi Tim Teknis Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Spek Atap Industri 🏭', 'Buka Katalog Resmi 📖', 'Hubungi Tim Teknis WA 💬']
    }
  }
  const isAskingBestPick = (
    /\b(paling\s*(?:bagus|rekomen|recomen|rekomended|recomended|recommended|cocok|mantap|unggul|ideal|juara|oke|worth)|mana\s*(?:yang|yg)\s*(?:paling|lebih|bagus|rekomen|recomen|rekomended|recomended|cocok)|mending\s*(?:pilih\s*)?mana|bagusan\s*mana|rekomen\s*mana|recomen\s*mana|rekomendasi\s*terbaik|juara\s*mana|nomor\s*berapa\s*(?:yang|yg)\s*bagus|pilih\s*(?:yang|yg)\s*mana|saran\s*utama|which\s*one\s*is\s*(?:the\s*)?(?:best|most\s*recommended|better))\b/i.test(cleanLower) ||
    /^(yang\s*)?paling\s*(bagus|rekomen|recomen|rekomended|recomended|recommended|cocok|mantap|oke)$/i.test(cleanLower) ||
    /^(mana\s*(yang|yg)\s*(paling|lebih)\s*(bagus|rekomen|recomen|rekomended|recomended|cocok))$/i.test(cleanLower) ||
    cleanLower === 'yang mana' || cleanLower === 'yang mana paling bagus'
  )

  if (isAskingBestPick) {
    if (buildingType === 'sekolah') {
      if (isEnglish) {
        return {
          reply: `For a **school building project**, where the primary priorities are **a quiet classroom environment (rain soundproofing), cool temperatures, and student earthquake safety**, MiCan's **#1 Top Pick (Grand Champion)** is: 🏆✨\n\n🥇 **Kencana Stone-Coated Metal Tile (Rocky / Tora-Tora Profile)**!\n\nWhy is it the absolute best recommendation for your school project?\n1. 🌧️ **Super Quiet Rain Protection**: Natural volcanic stone granules drastically absorb heavy rain impact—keeping classrooms quiet and focused without rain clatter.\n2. ❄️ **Cooler Classrooms**: Natural volcanic stone reflects solar UV radiation, keeping classroom temperatures pleasant all day.\n3. 🌍 **Earthquake Safety**: Weighing only ~1/6 of concrete tiles, it minimizes roof dead load, ensuring superior earthquake resistance for students and teachers!\n\n💡 **Alternative for Extra-Wide Spans (Auditoriums / Gyms)**:\nPair **Kencana Spandek KR-5 / Ecospan 1000** with **Air Clad Insulation** under the sheets for 100% leak protection, noise reduction, and thermal control.\n\nYou can easily simulate material requirements in our calculator:\n👉 [Open Lightweight Steel Calculator](/kalkulator-kencana)`,
          suggestions: ['Open Calculator 🧮', 'Stone Coated Tile Specs 🧱', 'Contact Halo KENCANA WhatsApp 💬']
        }
      }
      return {
        reply: `Nah, kalau untuk **gedung sekolahan**, prioritas utamanya adalah menciptakan ruang kelas yang **kondusif untuk belajar (hening saat hujan & sejuk)** serta **keamanan struktur tahan gempa** bagi siswa dan guru. Rekomendasi nomor 1 (juara utama) dari MiCan adalah: 🏆✨\n\n🥇 **Genteng Metal Pasir Kencana (Tipe Rocky / Tora-Tora)**!\n\nKenapa Genteng Metal Pasir Rocky/Tora-Tora jadi yang paling recommended untuk sekolahan?\n1. 🌧️ **Paling Kedap Suara Hujan (Kelas Hening)**: Lapisan batuan vulkanik alaminya langsung meredam hantaman butiran air hujan, jadi saat hujan lebat di dalam ruang kelas tetap hening dan tenang (guru tidak perlu berteriak saat menerangkan pelajaran).\n2. ❄️ **Paling Adem & Sejuk**: Batuan alam memantulkan radiasi sinar UV matahari secara optimal, bikin suhu ruang kelas sejuk tanpa harus boros listrik pendingin ruangan.\n3. 🌍 **Tahan Lama & Aman Gempa**: Bobotnya hanya ~1/6 genteng beton sehingga struktur kuda-kuda Kanal C & Reng jauh lebih awet dan ramah gempa demi keselamatan siswa!\n\n💡 **Alternatif Bentang Sangat Lebar (Aula / Gedung Serbaguna)**:\nJika gedung menggunakan bentang atap sangat lebar dengan atap spandek (**KR-5** atau **Ecospan 1000**), wajib dipadukan dengan **Insulasi Air Clad Kencana** (aluminium foil bubble) agar tetap hening dan adem.\n\nUntuk estimasi kebutuhan materialnya, Kakak bisa langsung cek simulasinya di Kalkulator Kencana yaa:\n👉 [Buka Halaman Kalkulator Kencana](/kalkulator-kencana)`,
        suggestions: ['Buka Kalkulator Kencana 🧮', 'Lihat Spesifikasi Genteng Pasir 🧱', 'Hubungi Tim Teknis WA 💬']
      }
    }

    if (buildingType === 'ruko') {
      if (isEnglish) {
        return {
          reply: `For a **shophouse (ruko) project**, where the primary challenges are low-pitch mono-slope roofs and zero leakage tolerance, MiCan's **#1 Top Pick (Grand Champion)** is: 🏆✨\n\n🥇 **Kencana Boltless Ecoclip / Ecosnap (Concealed Clip System)**!\n\nWhy Ecoclip is the most recommended for shophouses:\n1. 🔒 **100% Leak-Proof for Low-Pitch Roofs**: Concealed clip fixing under the sheets—ZERO screw holes on top. Eliminates leaks and screw rust forever (effective down to 3° pitch)!\n2. 📐 **Clean Architectural Lines**: Seamless modern aesthetic behind the parapet wall.\n3. 🏢 **Mezzanine Decking**: Pair with **Kencana Bondek Ecodeck 1000** for fast, high-strength 2nd floor concrete casting.\n\nYou can easily simulate material requirements for your shophouse in our calculator:\n👉 [Open Lightweight Steel Calculator](/kalkulator-kencana)`,
          suggestions: ['Open Calculator 🧮', 'Concealed Ecoclip Specs 🔒', 'Contact Halo KENCANA WhatsApp 💬']
        }
      }
      return {
        reply: `Nah, kalau untuk **bangunan ruko (rumah toko)**, tantangan utamanya adalah atap yang biasanya miring landai tersembunyi di balik dinding parapet fasad depan, serta kebutuhan dak lantai 2/mezanin. Rekomendasi nomor 1 (juara utama) dari MiCan adalah: 🏆✨\n\n🥇 **Atap Tanpa Baut Ecoclip / Ecosnap Kencana (Sistem Klip Tersembunyi)**!\n\nKenapa Atap Ecoclip paling recommended untuk ruko?\n1. 🔒 **100% Bebas Bocor Seumur Hidup**: Dipasang dengan sistem klip jepit tersembunyi di bawah atap TANPA sekrup tembus dari luar. Menghilangkan risiko bocor dan karat pada sudut kemiringan atap landai khas ruko (aman mulai sudut 3°).\n2. 📐 **Tampilan Sangat Clean**: Menghadirkan profil atap modern tanpa kepala baut berserakan.\n3. 🏢 **Paket Lengkap Cor Lantai 2 / Mezanin**: Padukan dengan **Bondek Ecodeck 1000 Kencana** yang menghemat volume cor beton hingga 15% dan tanpa bongkar bekisting triplek!\n\n💡 **Alternatif Efisien**: Atap Spandek **KR-5 Kencana** dengan talang anti-kapiler pencegah tampias.\n\nUntuk estimasi kebutuhan material ruko Kakak, silakan langsung hitung di Kalkulator Kencana ya:\n👉 [Buka Halaman Kalkulator Kencana](/kalkulator-kencana)`,
        suggestions: ['Buka Kalkulator Kencana 🧮', 'Atap Bebas Bocor Ecoclip 🔒', 'Hubungi Tim Teknis WA 💬']
      }
    }

    if (buildingType === 'gudang') {
      if (isEnglish) {
        return {
          reply: `For a **warehouse or industrial project**, MiCan's **#1 Top Pick (Grand Champion)** is: 🏆✨\n\n🥇 **Kencana Spandek Ecospan 1000 + Turbine Ventilator**!\n\nKey advantages:\n1. 📐 **1000 mm Effective Width**: Covers large roof spans with fewer sheets, saving overlaps and fasteners.\n2. 🌪️ **Continuous Heat Extraction**: Kencana Turbine Ventilators run 24/7 without electricity, keeping warehouse air fresh.\n3. ❄️ **Cool Comfort**: Pair with Kencana Air Clad insulation underneath.\n\nSimulate your warehouse materials at:\n👉 [Open Lightweight Steel Calculator](/kalkulator-kencana)`,
          suggestions: ['Open Calculator 🧮', 'Spandek Ecospan 1000 📐', 'Contact Halo KENCANA WhatsApp 💬']
        }
      }
      return {
        reply: `Nah, kalau untuk **bangunan gudang atau pabrik**, rekomendasi nomor 1 (juara utama) dari MiCan adalah: 🏆✨\n\n🥇 **Atap Spandek Ecospan 1000 Kencana + Turbin Ventilator**!\n\nKenapa Ecospan 1000 paling recommended untuk gudang?\n1. 📐 **Lebar Efektif 1 Meter (1000 mm)**: Menutup bentang luas gudang dengan jumlah lembaran paling efisien, hemat baut sekrup, dan cepat selesai.\n2. 🌪️ **Sirkulasi Udara 24 Jam**: Dilengkapi **Turbin Ventilator Kencana** yang berputar otomatis tanpa listrik untuk menyedot udara panas dan pengap.\n3. ❄️ **Tetap Sejuk**: Dipadukan dengan lapisan **Insulasi Air Clad Kencana**.\n\nUntuk estimasi kebutuhan atap gudang Kakak, silakan langsung hitung di:\n👉 [Buka Halaman Kalkulator Kencana](/kalkulator-kencana)`,
        suggestions: ['Buka Kalkulator Kencana 🧮', 'Spandek Ecospan 1000 📐', 'Hubungi Tim Teknis WA 💬']
      }
    }

    // Default: Perumahan / Rumah Tinggal
    if (isEnglish) {
      return {
        reply: `For a **residential project requiring modern aesthetics, rain noise soundproofing, and lifelong durability**, MiCan's **#1 Top Pick (Grand Champion)** is: 🏆✨\n\n🥇 **Kencana Stone-Coated Metal Tile (Rocky / Cakra Minimalist Profile)**!\n\nHere is why it is the absolute best recommendation for your housing project:\n1. 🌧️ **Super Quiet Rain Protection**: Natural volcanic stone granules drastically absorb heavy rain impact noise—keeping bedrooms quiet, calm, and peaceful.\n2. ❄️ **Cooler Indoors**: Natural volcanic stone reflects solar heat radiation, keeping home interiors naturally cool without over-relying on AC.\n3. 🏠 **Luxurious Modern Minimalist Appeal**: The sharp square geometric profile enhances your house facade with high-value elegance.\n4. 💪 **Lightweight & High Durability**: Weighing only ~1/6 of concrete tiles, it significantly reduces roof loads, providing superior earthquake resistance and preventing truss sagging for decades!\n\n💡 **Alternative for Flat/Ultra-Low Pitch Architecture**:\nIf your units use hidden/low-pitch mono-slope roofs (angle 3°–15°), **Boltless Ecoclip (Concealed Clip System) + Air Clad Insulation** is the best alternative for 100% leak-proof security!\n\nFine-tune your project calculation directly at:\n👉 [Open Lightweight Steel Calculator](/kalkulator-kencana)`,
        suggestions: ['Open Calculator 🧮', 'Stone Coated Tile Specs 🧱', 'What Framing to Use? 🏗️']
      }
    }
    return {
      reply: `Nah, kalau untuk **proyek perumahan & hunian** dengan kriteria **estetik modern, kedap suara hujan, dan awet/tahan lama**, dari opsi tadi rekomendasi nomor 1 (juara utama) dari MiCan adalah: 🏆✨\n\n🥇 **Genteng Metal Pasir Kencana (Tipe Rocky / Cakra Minimalis)**!\n\nKenapa Genteng Metal Pasir Rocky/Cakra jadi yang paling recommended untuk rumah Kakak?\n1. 🌧️ **Paling Kedap Suara Hujan**: Lapisan batuan vulkanik alaminya langsung meredam hantaman butiran air hujan, jadi saat hujan lebat di dalam rumah tetap hening, tenang, dan nyaman (tidak berisik bergemuruh seperti seng/spandek biasa).\n2. ❄️ **Paling Adem & Sejuk**: Batuan alam memantulkan radiasi sinar UV dan panas matahari secara optimal, bikin suhu hunian sejuk tanpa boros tagihan listrik AC.\n3. 🏠 **Estetika Perumahan Mewah & Rapi**: Desain geometris kotaknya memberi kesan fasad rumah modern yang elegan, presisi, dan bernilai jual tinggi.\n4. 💪 **Tahan Lama & Aman Gempa**: Terbuat dari plat baja Zincalume mutu tinggi anti-karat & anti-rayap, dengan bobot hanya ~1/6 genteng beton sehingga struktur kuda-kuda Kanal C & Reng jauh lebih awet dan ramah gempa!\n\n💡 **Alternatif Menarik (Desain Atap Landai/Clean)**:\nKalau konsep arsitektur rumah Kakak mengusung atap miring tersembunyi/landai dengan konsep flat clean, opsi ke-2 yaitu **Ecoclip (Atap Tanpa Baut)** yang dipadukan dengan **Insulasi Air Clad Kencana** adalah juara untuk 100% bebas risiko bocor seumur hidup!\n\nUntuk menghitung simulasi kebutuhan genteng metal dan rangkanya, Kakak bisa langsung buka:\n👉 [Buka Halaman Kalkulator Kencana](/kalkulator-kencana)`,
      suggestions: ['Buka Kalkulator Kencana 🧮', 'Pilihan Warna Genteng Pasir 🎨', 'Rangkanya Pakai Apa? 🏗️']
    }
  }

  // ─────────────────────────────────────────────
  // 2.2. MULTI-TURN DISKUSI: User Memilih / Bertanya Opsi 1 (Genteng Metal Pasir / Rocky / Cakra)
  // ─────────────────────────────────────────────
  const isSelectingOption1 = (
    /\b(nomor\s*1|no\.?\s*1|opsi\s*1|pilihan\s*1|yang\s*pertama|pertama|yang\s*nomor\s*satu|nomor\s*satu|option\s*1|first\s*one|number\s*one)\b/i.test(lower) ||
    (/\b(genteng\s*pasir|berpasir|pasir|rocky|cakra|tora)\b/i.test(lower) && /\b(mau|pilih|ambil|suka|tertarik|gimana|gmn|kelebihan|detail|jelasin|specs|spesifikasi)\b/i.test(lower)) ||
    lower === 'yang nomor 1' || lower === 'nomor 1' || lower === 'opsi 1' || lower === 'yang berpasir' || lower === 'genteng pasir aja' || lower === 'yang pasir'
  )

  if (isSelectingOption1) {
    if (isEnglish) {
      return {
        reply: `Excellent choice, Kak! 👍 **Kencana Stone-Coated Metal Tiles (Rocky / Cakra Minimalist Profile)** is the top customer favorite for modern residential housing!\n\nTo ensure maximum structural strength, here is the recommended Kencana installation standard:\n1. 🏗️ **Roof Truss (Kuda-Kuda)**: Use **Kanal C (C75 Kencana Truss)**, thickness 0.75 mm (C75.75) made of certified High Tensile G550 steel.\n2. 🔨 **Tile Batten (Reng)**: Pair with **Kencana Asymmetrical Reng (U30 / U32)** featuring exclusive batten geometry that locks tiles firmly to prevent slippage.\n3. 🎨 **Popular Colors**: Hitam Karang (favorite for modern monochrome facades), Merah Merapi, Coklat Toraja, and Biru Pasifik.\n\nWould you like to simulate your C75 and Reng piece counts in the Kencana Calculator, or explore the color catalog first? 😊`,
        suggestions: ['Open Calculator 🧮', 'View Color Catalog 🎨', 'Contact Telemarketing WA 💬']
      }
    }
    return {
      reply: `Pilihan yang sangat tepat, Kak! 👍 **Genteng Metal Pasir Kencana (Tipe Rocky / Cakra Minimalis)** memang idola utama untuk perumahan minimalis modern yang mengutamakan kenyamanan dan estetika premium.\n\nBiar perencanaannya semakin matang, ini panduan paduan struktur terbaiknya dari Kencana:\n1. 🏗️ **Rangka Kuda-Kuda**: Gunakan **Kanal C (C75 Kencana Truss)** tebal 0.75 mm (C75.75) dari baja mutu tinggi High Tensile G550 SNI 8399:2017.\n2. 🔨 **Dudukan Genteng**: Wajib dipadukan dengan **Reng Asimetris Kencana (U30 / U32)** yang punya sayap asimetris khusus untuk mengunci genteng agar tidak bergeser atau melorot saat diinjak tukang.\n3. 🎨 **Pilihan Warna Favorit**: Hitam Karang (paling diminati untuk fasad minimalis monokrom), Merah Merapi, Coklat Toraja, dan Biru Pasifik.\n\nMau coba hitung simulasinya di Kalkulator Kencana, atau mau intip katalog warnanya dulu nih Kak? 😊`,
        suggestions: ['Buka Kalkulator Kencana 🧮', 'Lihat Katalog Warna 🎨', 'Hubungi Telemarketing WA 💬']
      }
  }

  // ─────────────────────────────────────────────
  // 2.3. MULTI-TURN DISKUSI: User Memilih / Bertanya Opsi 2 (Ecoclip / Atap Tanpa Baut)
  // ─────────────────────────────────────────────
  const isSelectingOption2 = (
    /\b(nomor\s*2|no\.?\s*2|opsi\s*2|pilihan\s*2|yang\s*kedua|kedua|yang\s*nomor\s*dua|nomor\s*dua|option\s*2|second\s*one|number\s*two)\b/i.test(lower) ||
    (/\b(ecoclip|ecosnap|tanpa\s*baut|klip|clip|clean)\b/i.test(lower) && /\b(mau|pilih|ambil|suka|tertarik|gimana|gmn|kelebihan|detail|jelasin|specs|spesifikasi)\b/i.test(lower)) ||
    lower === 'yang nomor 2' || lower === 'nomor 2' || lower === 'opsi 2' || lower === 'yang tanpa baut' || lower === 'ecoclip aja' || lower === 'yang clean'
  )

  if (isSelectingOption2) {
    if (isEnglish) {
      return {
        reply: `Great taste, Kak! Option #2 — **Kencana Boltless Ecoclip / Ecosnap** is a huge favorite among contemporary architects! 🔒✨\n\nKey advantages:\n1. 🔒 **100% Leak-Proof**: Secured with hidden clips underneath the sheet—ZERO screw penetrations on the roof surface. Eliminates rusty screw holes and worn rubber washers forever!\n2. 📐 **Ideal for Gentle Pitch**: Perfect for low-pitch roofs (effective down to 3° slope).\n3. 🌧️ **Quiet & Cool Tip**: Install **Kencana Air Clad Insulation** under Ecoclip sheets to reflect radiant solar heat and dampen heavy rain noise.\n\nWould you like MiCan to connect you with our engineering desk on WhatsApp to review your roof layout and clip specifications? 😊`,
        suggestions: ['Contact Engineering WA 💬', 'Concealed Ecoclip Specs 📖', 'Open Calculator 🧮']
      }
    }
    return {
      reply: `Mantap banget seleranya, Kak! Opsi ke-2 yaitu **Atap Tanpa Baut Ecoclip / Ecosnap Kencana** adalah favorit para arsitek untuk rumah berkonsep *contemporary minimalist*! 🔒✨\n\nKelebihan utamanya:\n1. 🔒 **100% Bebas Bocor**: Menggunakan sistem jepit klip tersembunyi (*concealed clip fixing*) di bawah atap TANPA melubangi lembaran atap dengan sekrup dari luar. Bebas risiko karat lubang sekrup dan karet getas seumur hidup!\n2. 📐 **Sangat Cocok untuk Atap Landai**: Aman dipasang pada sudut kemiringan rendah (bahkan mulai dari sudut kemiringan 3°).\n3. 🌧️ **Tips Biar Tetap Adem & Hening**: Pasang lapisan **Insulasi Air Clad Kencana** di bawah lembaran Ecoclip untuk meredam panas matahari dan meredam suara air hujan lebat.\n\nApakah arsitektur perumahannya memakai model atap miring satu sisi (pelana landai) Kak? Mau MiCan sambungkan ke tim teknis di WhatsApp untuk konsultasi denah dan kebutuhan klipnya? 😊`,
      suggestions: ['Konsultasi Tim Teknis WA 💬', 'Lihat Spesifikasi Ecoclip 📖', 'Buka Kalkulator Kencana 🧮']
    }
  }

  // ─────────────────────────────────────────────
  // 2.4. MULTI-TURN DISKUSI: User Memilih / Bertanya Opsi 3 (Spandek KR-5)
  // ─────────────────────────────────────────────
  const isSelectingOption3 = (
    /\b(nomor\s*3|no\.?\s*3|opsi\s*3|pilihan\s*3|yang\s*ketiga|ketiga|yang\s*nomor\s*tiga|nomor\s*tiga|option\s*3|third\s*one|number\s*three)\b/i.test(lower) ||
    (/\b(spandek|kr-5|kr5|kr\s*5|5\s*gelombang)\b/i.test(lower) && /\b(mau|pilih|ambil|suka|tertarik|gimana|gmn|kelebihan|detail|jelasin|specs|spesifikasi)\b/i.test(lower)) ||
    lower === 'yang nomor 3' || lower === 'nomor 3' || lower === 'opsi 3' || lower === 'spandek aja' || lower === 'spandek kr-5 aja'
  )

  if (isSelectingOption3) {
    if (isEnglish) {
      return {
        reply: `Understood, Kak! **Kencana Spandek KR-5** is a highly efficient, durable, and cost-effective roofing choice for residential and commercial projects! 🌧️👍\n\nKey Highlights:\n1. 🌊 **Anti-Capillary Groove**: Engineered with a built-in overflow gutter along sheet overlaps, stopping rain seepage during stormy weather.\n2. ⚡ **Rapid & Precise Installation**: Effective width of 760 mm with 5 sharp trapezoidal ribs.\n3. ❄️ **Cool & Soundproof Tip**: Pair with **Kencana Air Clad Insulation** under the sheets to reduce rain noise and keep interior rooms cool.\n\nTo simulate sheet and truss requirements for your building dimensions, head directly to our interactive tool: 👉 [Open Lightweight Steel Calculator](/kalkulator-kencana) 🧮`,
        suggestions: ['Open Calculator 🧮', 'View Product Catalog 📖', 'Contact Telemarketing WA 💬']
      }
    }
    return {
      reply: `Siap Kak! **Atap Spandek KR-5 Kencana** adalah pilihan yang sangat efisien, kokoh, dan bernilai ekonomis tinggi untuk proyek perumahan! 🌧️👍\n\nKeunggulan Spandek KR-5:\n1. 🌊 **Talang Anti-Kapiler**: Dilengkapi lekukan khusus di sambungan overlap yang mencegah air hujan merembes atau tampias saat terpaan angin badai.\n2. ⚡ **Pemasangan Cepat & Rapi**: Bentang lebar efektif 760 mm dengan profil 5 gelombang trapesium tegas yang kokoh.\n3. ❄️ **Tips Supaya Adem & Kedap Suara**: Karena bahan dasarnya plat baja Zincalume, sangat disarankan menambahkan **Insulasi Air Clad Kencana** di bawah spandek agar tidak berisik saat hujan dan suhu dalam rumah tetap adem di siang hari.\n\nUntuk menghitung estimasi lembaran KR-5 dan rangkanya secara presisi, Kakak bisa langsung cek di Kalkulator Kencana lho: 👉 [Buka Kalkulator Baja Ringan](/kalkulator-kencana) 🧮`,
      suggestions: ['Buka Kalkulator Kencana 🧮', 'Lihat Katalog Produk 📖', 'Hubungi Telemarketing WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.5. MULTI-TURN DISKUSI: Perbandingan Antar Opsi (Comparison Matrix)
  // ─────────────────────────────────────────────
  const isAskingComparison = (
    (/\b(beda|bedanya|perbedaan|bandingkan|dibanding|vs|versus|difference)\b/i.test(lower) && (
      /\b(nomor|opsi|1|2|3|pasir|genteng|spandek|ecoclip|ecosnap|kr-5)\b/i.test(lower) ||
      lastAssistantOfferedRoofOptions || previousTopic !== ''
    )) ||
    lower.includes('bedanya apa') || lower.includes('apa bedanya') ||
    lower.includes('bagusan mana genteng pasir sama spandek') ||
    lower.includes('spandek sama genteng pasir')
  )

  if (isAskingComparison) {
    if (isEnglish) {
      return {
        reply: `To help you decide with confidence, here is a practical comparison between **Stone-Coated Metal Tiles, Boltless Ecoclip, and Spandek KR-5**, Kak: 😊\n\n1. 🏠 **Stone-Coated Metal Tiles (Rocky / Cakra)**:\n   - **Aesthetics**: Luxurious modular tile pattern, timeless residential appeal.\n   - **Rain & Heat Comfort**: ⭐️⭐️⭐️⭐️⭐️ (Best in class: volcanic granules absorb rain noise and reflect heat).\n   - **Ideal Pitch**: 20° - 45° (gable / hip roofs).\n\n2. 🔒 **Concealed Boltless Ecoclip**:\n   - **Aesthetics**: Ultra-flat, modern architectural clean lines without visible screws.\n   - **Leak Protection**: ⭐️⭐️⭐️⭐️⭐️ (100% leak-proof hidden clip fixing).\n   - **Ideal Pitch**: 3° - 15° (low pitch mono-slopes).\n\n3. 🌧️ **Spandek KR-5**:\n   - **Aesthetics**: Industrial/minimalist trapezoidal 5-rib profile.\n   - **Cost Efficiency**: ⭐️⭐️⭐️⭐️⭐️ (Fastest installation and most economical).\n   - **Tips**: Add Air Clad insulation for optimal rain noise dampening.\n\n💡 **MiCan's Summary**: For quiet bedrooms, superior heat comfort, and a prestigious housing look, **Stone-Coated Metal Tiles** is the clear winner! 👍\n\nWhich style fits your housing architectural vision best? 😊`,
        suggestions: ['Stone Coated Tile Specs 🧱', 'Concealed Ecoclip Specs 🔒', 'Calculate Roof Materials 🧮']
      }
    }
    return {
      reply: `Biar makin mantap menentukan pilihan, ini dia **Perbandingan Praktis antara Genteng Metal Pasir, Ecoclip, dan Spandek KR-5** dari Kencana ya Kak: 😊\n\n1. 🏠 **Genteng Metal Pasir (Rocky / Cakra)**:\n   - **Tampilan**: Pola genteng kotak modular, kesan mewah & berkelas untuk perumahan.\n   - **Kenyamanan Suara & Panas**: ⭐️⭐️⭐️⭐️⭐️ (Paling hening & adem berkat lapisan batuan vulkanik alami).\n   - **Kemiringan Ideal**: 20° - 45° (atap pelana / limasan).\n\n2. 🔒 **Atap Tanpa Baut Ecoclip**:\n   - **Tampilan**: Lembaran datar panjang sangat clean tanpa kepala sekrup terlihat di atas atap.\n   - **Ketahanan Bocor**: ⭐️⭐️⭐️⭐️⭐️ (100% bebas bocor dengan sistem klip jepit tersembunyi).\n   - **Kemiringan Ideal**: 3° - 15° (atap miring landai / arsitektur minimalis modern).\n\n3. 🌧️ **Spandek KR-5**:\n   - **Tampilan**: Lembaran 5 gelombang trapesium tegas & modern.\n   - **Efisiensi Biaya**: ⭐️⭐️⭐️⭐️⭐️ (Paling cepat dipasang, bentang luas, dan sangat ekonomis).\n   - **Tips**: Tambahkan Insulasi Air Clad agar tidak berisik saat hujan lebat.\n\n💡 **Kesimpulan Rekomendasi MiCan**: Kalau prioritas utama Kakak adalah **rumah yang adem, hening saat hujan, dan fasad perumahan yang bernilai jual tinggi**, pilihan nomor satu tetap **Genteng Metal Pasir Kencana**! 👍\n\nKira-kira konsep atap perumahan Kakak lebih condong ke model yang mana nih? 😊`,
      suggestions: ['Katalog Genteng Metal 📖', 'Atap Bebas Bocor Ecoclip 🔒', 'Hitung Kebutuhan Atap 🧮']
    }
  }

  // ─────────────────────────────────────────────
  // 2.6. MULTI-TURN DISKUSI: Rangka / Kuda-Kuda / Struktur Baja Ringan
  // ─────────────────────────────────────────────
  const isAskingFraming = (
    /\b(rangka|rangkanya|kuda-kuda|kuda kuda|kudakuda|kasau|rafter|strukturnya|struktur\s*atap|pakai\s*baja\s*apa|truss|frame|framing)\b/i.test(lower) &&
    !/\b(plafon|partisi|gypsum|pvc)\b/i.test(lower) &&
    !/\b(\d+\s*(?:m|meter)?\s*[xX*]\s*\d+)\b/.test(lower) &&
    !/\b(berapa batang|butuh berapa|hitung|itung)\b/i.test(lower)
  )

  if (isAskingFraming) {
    if (isEnglish) {
      return {
        reply: `For a rock-solid, SNI-certified roof framing that lasts for decades, Kencana's official structural standard is: 🏗️✨\n\n1. 🏗️ **Roof Trusses & Rafters**: **Kanal C (C75 Kencana Truss)**, recommended variant **C75.75** (0.75 mm thickness) made from High Tensile G550 steel (tensile strength 5,500 kg/cm²) conforming to SNI 8399:2017.\n2. 🔨 **Tile Battens**: **Kencana Asymmetrical Reng (U30 / U32)** thickness 0.45 mm, engineered with an exclusive slope that locks tiles tightly so they don't slide.\n3. 🔩 **Fasteners**: **Kencana SDS Screws with Ruspert Coating** passed 1,000-Hour Salt Spray Test (SST) for zero corrosion around screw points.\n\n💡 This lightweight steel system is termite-proof, fire-resistant, and significantly safer during earthquakes compared to heavy wood or concrete structures!\n\nWould you like MiCan to calculate the estimated C75 and Reng piece counts for your building dimensions in the Kencana Calculator? 🧮`,
        suggestions: ['Open Calculator 🧮', 'View Truss Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Untuk rangka atap perumahan yang kokoh, berstandar SNI, dan tahan puluhan tahun, kombinasi terbaik dari Kencana adalah: 🏗️✨\n\n1. 🏗️ **Balok Kuda-Kuda & Kasau (Rafter)**:\n   - Gunakan **Kanal C (C75 Kencana Truss)**, varian **C75.75** (tebal 0.75 mm) atau **C75.80**.\n   - Dibuat dari baja mutu tinggi **High Tensile G550** (kuat tarik 5.500 kg/cm²) berlapis Zinc-Aluminium tahan karat SNI 8399:2017 & SNI 4096.\n\n2. 🔨 **Dudukan & Kaitan Genteng (Reng)**:\n   - Gunakan **Reng Asimetris Kencana (U30 atau U32)** tebal 0.45 mm.\n   - *Reng Asimetris* Kencana memiliki profil kemiringan khusus yang mengunci genteng lebih kuat agar tidak melorot saat diinjak atau diterpa angin kencang!\n\n3. 🔩 **Baut Sekrup Rangka**:\n   - Gunakan **Baut SDS Kencana berlapisan Ruspert Coating** yang lolos uji korosi 1.000 Jam Salt Spray Test (SST).\n\n💡 Rangka baja ringan Kencana ini bobotnya sangat ringan sehingga ramah gempa, anti-rayap seumur hidup, dan tidak melendut!\n\nMau MiCan bantu simulasikan kebutuhan batang Kanal C dan Rengnya di Halaman Kalkulator Kencana? Kakak cukup sebutkan perkiraan ukuran denahnya! 😊`,
      suggestions: ['Buka Kalkulator Baja Ringan 🧮', 'Lihat Katalog Rangka Atap 📖', 'Hubungi Halo KENCANA WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.7. MULTI-TURN DISKUSI: Durabilitas / Ketahanan Karat / Ramah Gempa
  // ─────────────────────────────────────────────
  const isAskingDurabilitySafety = (
    (/\b(tahan\s*berapa\s*(?:tahun|lama)|bisa\s*tahan\s*berapa|awet\s*(?:ga|gak|kah|berapa)|seberapa\s*awet|aman\s*gempa|tahan\s*gempa|anti\s*gempa|tahan\s*badai|anti\s*badai|how\s*long|durability|earthquake)\b/i.test(lower) ||
     /\b(karatan\s*ga|tahan\s*karat)\b/i.test(lower)) &&
    !/\b(pantai|laut|pesisir|asin|tepi laut|pinggir pantai)\b/i.test(lower)
  )

  if (isAskingDurabilitySafety) {
    if (isEnglish) {
      return {
        reply: `KENCANA lightweight steel and roofing systems are engineered to **last for decades and often outlast the building itself**, Kak! 🛡️👍\n\nWhy is Kencana exceptionally durable and earthquake-safe?\n1. 🛡️ **Certified Galvalume/Zincalume Coating**: Fully conforming to SNI 8399:2017 & SNI 4096, protecting steel from tropical corrosion and moisture for decades.\n2. 🐜 **100% Termite-Proof & Fire-Resistant**: Zero rot, termite decay, or warping—completely maintenance-free!\n3. 🌍 **Superior Earthquake Resistance**: Kencana metal roof tiles weigh only ~1/6 of concrete tiles. The dramatically reduced roof mass prevents building collapse and structural inertia during seismic tremors.\n4. 💪 **High Tensile G550 Steel**: High strength rating holding firm against severe windstorms without bending.\n\nWould you like to explore our product specifications or calculate requirements for your project? 😊`,
        suggestions: ['View Product Catalog 📖', 'Calculate Roof Materials 🧮', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Baja ringan dan penutup atap **KENCANA** dijamin **super awet dan bisa bertahan puluhan tahun bahkan seumur hidup bangunan**, Kak! 👍🛡️\n\nKenapa bisa seawet dan seaman itu?\n1. 🛡️ **Lapisan Zinc-Aluminium Asli SNI**: Mengacu pada SNI 8399:2017 & SNI 4096, lapisan anti-korosinya melindungi inti baja dari karat ekstrem dan cuaca tropis hingga puluhan tahun (*Kualitas Pasti, Tidak Tipu-Tipu*).\n2. 🐜 **100% Anti-Rayap & Tahan Api**: Tidak seperti kayu yang lapuk atau keropos dimakan rayap, baja ringan Kencana bebas biaya perawatan seumur hidup.\n3. 🌍 **Ramah Gempa & Super Aman**: Bobot genteng metal pasir Kencana hanya ~1/6 dari genteng beton. Beban ke dinding dan pondasi rumah sangat ringan, sehingga meminimalisir risiko runtuh saat terjadi gempa bumi.\n4. 💪 **Kekuatan High Tensile G550**: Memiliki kuat tarik hingga 5.500 kg/cm², kokoh menahan terpaan angin badai tanpa melendut.\n\nAda yang mau Kakak tanyakan lagi seputar jaminan mutu dan spesifikasi teknis Kencana? 😊`,
      suggestions: ['Keunggulan KENCANA ✨', 'Lihat Katalog Produk 📖', 'Hubungi Halo KENCANA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.8. MULTI-TURN DISKUSI: Persetujuan / Lanjut Obrolan ("iya", "boleh", "coba", "lanjut", "mau", dll)
  // ─────────────────────────────────────────────
  const isShortAgreement = /^(iya|mau|boleh|oke|ok|sip|siap|coba|lanjut|bantu dong|mau dong|iya dong|boleh deh|yes|sure|ok please)\b/i.test(lower) && lower.split(/\s+/).length <= 4

  if (isShortAgreement && (lastAssistantOfferedRoofOptions || previousTopic !== '' || buildingType !== '')) {
    const projLabel = buildingType ? `proyek **${buildingType}**` : 'bangunan'
    if (isEnglish) {
      return {
        reply: `Awesome, Kak! To calculate the exact material requirements for your ${buildingType || 'building'} project, please calculate directly using our official **KENCANA Calculator**! 🧮✨\n\n👉 **[Open Lightweight Steel Calculator](/kalkulator-kencana)**\n\nSimply input your building dimensions (length x width) and select your roof model & pitch angle. The required pieces of Kanal C75, Reng, screws, and roof sheets will be calculated automatically, and you can download the PDF report! 📄\n\nOr if you have architectural blueprints ready for review, you can consult with our technical team:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Open Calculator 🧮', 'Contact Engineering WA 💬', 'View Color Catalog 🎨']
      }
    }
    return {
      reply: `Mantap Kak! Untuk menghitung estimasi kebutuhan material ${projLabel} Kakak secara presisi, aman secara struktur SNI, dan bebas bahan terbuang (*zero-waste*), silakan langsung gunakan **Kalkulator Kencana** yaa! 🧮✨\n\n👉 **[Buka Halaman Kalkulator Kencana](/kalkulator-kencana)**\n\nDi halaman kalkulator, Kakak cukup:\n1. Masukkan ukuran panjang & lebar bangunan\n2. Pilih model atap (Pelana, Limasan, atau Miring Landai) serta sudut kemiringannya (°)\n3. Rincian kebutuhan batang **Kanal C (C75)**, **Reng Asimetris**, baut sekrup, hingga lembaran penutup atap akan terhitung otomatis dan bisa langsung **diunduh dalam format PDF**! 📄\n\nAtau jika Kakak memiliki gambar denah khusus, mau MiCan sambungkan ke tim teknis Halo Kencana di WhatsApp? 😊`,
      suggestions: ['Buka Kalkulator Kencana 🧮', 'Hubungi Tim Teknis WA 💬', 'Lihat Katalog Produk 📖']
    }
  }

  // ─────────────────────────────────────────────
  // 2.9. DISKUSI: Baja Ringan vs Kayu (Perbandingan Material Rangka)
  // ─────────────────────────────────────────────
  if (
    /\b(kayu|mending baja ringan|mending kayu|baja ringan vs kayu|kayu vs baja ringan|baja ringan atau kayu|kenapa baja ringan|bagusan kayu|wood)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `Here is a clear comparison between **KENCANA Lightweight Steel vs Conventional Wood Framing**, Kak: 😊\n\n1. 🐜 **100% Termite-Proof**: Wood is susceptible to rot and termites over time, whereas Kencana steel is 100% termite-proof and maintenance-free for a lifetime.\n2. 🔥 **Fire Resistant**: Lightweight steel is non-combustible (does not propagate fire).\n3. 📐 **Factory Precision**: Kencana trusses are laser-straight and will not warp, shrink, or twist due to weather changes.\n4. 💰 **Long-Term Value**: High-quality structural hardwood has become scarce and expensive. Kencana steel offers a significantly higher return on investment with zero maintenance costs!\n\nWould you like to explore truss specifications or simulate your roof requirements? 😊`,
        suggestions: ['Truss Specs (C75) 🏗️', 'Open Calculator 🧮', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Kalau dibandingkan dengan kayu, **baja ringan KENCANA jauh lebih unggul dan menguntungkan untuk investasi jangka panjang**, Kak! 😊👍\n\nIni 4 alasan utamanya:\n1. 🐜 **100% Anti-Rayap & Anti-Lapuk**: Kayu sangat rentan keropos dimakan rayap dan lapuk karena lembap, sedangkan baja ringan Kencana bebas perawatan seumur hidup!\n2. 🔥 **Tahan Api (Non-Combustible)**: Baja ringan tidak merambatkan api saat terjadi korsleting, sehingga jauh lebih aman untuk hunian keluarga.\n3. 📐 **Presisi Tinggi & Tidak Melengkung**: Kayu bisa melintir atau menyusut karena cuaca, sedangkan profil Kanal C & Reng Kencana sangat lurus dan presisi pabrikasi.\n4. 💰 **Biaya Jauh Lebih Ekonomis**: Kayu kelas 1 sekarang sangat langka dan mahal. Baja ringan Kencana ber-SNI memberikan kekuatan terjamin dengan biaya yang jauh lebih hemat!\n\nMau MiCan bantu buatkan estimasi kebutuhan rangka atapnya di Kalkulator Kencana? 😊`,
      suggestions: ['Spesifikasi Kanal C 🏗️', 'Buka Kalkulator Kencana 🧮', 'Hubungi Halo KENCANA WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.10. DISKUSI: Wilayah Pesisir / Pantai / Lembap / Tahan Karat Ekstrem
  // ─────────────────────────────────────────────
  if (
    /\b(pantai|laut|pesisir|tepi laut|pinggir pantai|uap garam|air laut|asin|korosif|coastal|beach|marine)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `For **coastal and high-humidity environments**, KENCANA provides superior corrosion protection, Kak! 🌊🛡️\n\nKey technical recommendations:\n1. 🛡️ **Galvalume/Zincalume Alloy**: Conforms to SNI 8399:2017 & SNI 4096, offering up to 4x higher corrosion resistance against marine salt air compared to ordinary galvanized steel.\n2. 🔒 **Roofing Recommendation**: Use **Kencana Boltless Ecoclip / Ecosnap**! Its hidden clip system eliminates exposed screw holes where ocean salt could pool and trigger rust.\n3. 🔩 **Fasteners**: Always use **Kencana SDS Screws with Ruspert Coating**, tested to pass 1,000-Hour Salt Spray Testing (SST).\n\nWould you like to consult our engineering desk on WhatsApp for your coastal project specifications? 😊`,
        suggestions: ['Concealed Ecoclip Specs 🔒', 'Contact Engineering WA 💬', 'View Product Catalog 📖']
      }
    }
    return {
      reply: `Untuk bangunan di **wilayah pesisir pantai atau daerah dengan kelembapan tinggi**, produk **KENCANA** dirancang khusus tahan terhadap udara asin dan korosi ekstrem, Kak! 🌊🛡️\n\nIni panduan spesifikasi terbaiknya:\n1. 🛡️ **Lapisan Zinc-Aluminium Asli SNI**: Mengacu pada SNI 8399:2017 & SNI 4096, lapisan Galvalume/Zincalume Kencana terbukti hingga 4x lebih tahan korosi uap garam dibanding seng galvanis biasa.\n2. 🔒 **Rekomendasi Penutup Atap**: Sangat disarankan memakai **Atap Tanpa Baut Ecoclip / Ecosnap Kencana**. Sistem jepit tersembunyi tanpa lubang sekrup tembus di atas atap mencegah resapan air laut dan endapan garam!\n3. 🔩 **Baut Khusus**: Wajib gunakan **Baut SDS Ruspert Coating Kencana** yang telah lulus uji ketahanan semprot garam 1.000 Jam Salt Spray Test (SST).\n\nMau MiCan hubungkan ke tim teknis di WhatsApp untuk konsultasi teknis proyek pesisir pantai Kakak? 😊`,
      suggestions: ['Atap Tanpa Baut Ecoclip 🔒', 'Konsultasi Tim Teknis WA 💬', 'Lihat Katalog Produk 📖']
    }
  }

  // ─────────────────────────────────────────────
  // 2.11. DISKUSI: Budget Terbatas / Solusi Hemat / Perumahan Subsidi
  // ─────────────────────────────────────────────
  if (
    /\b(budget|anggaran|biaya mepet|anggaran minim|hemat|paling murah|murah meriah|low budget|subsidi|perumahan subsidi|ekonomis|cost effective|affordable|anggaran efisien)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `For a **budget-friendly yet 100% SNI-compliant roof**, here are MiCan's top value-engineering recommendations from Kencana, Kak: 💡💰\n\n1. 🏠 **Roof Covering**: Use **Spandek KR-5** or **Ecospan (1000 mm effective width)**. The wide sheet width saves up to 15% on sheet overlaps and screw quantities!\n2. 🏗️ **Roof Truss**: Use **Kanal C75.65 Kencana Truss** paired with **Reng U30.40**. They meet official SNI safety standards at an economical price point.\n3. 🧮 **Zero Waste**: Input your exact dimensions into our **Kencana Calculator** so you only purchase the exact required pieces without leftover scrap!\n\nWould you like MiCan to help simulate your material needs in the calculator now? 😊`,
        suggestions: ['Open Calculator 🧮', 'Spandek KR-5 Specs 📖', 'Contact Telemarketing WA 💬']
      }
    }
    return {
      reply: `Tenang Kak! Kalau ingin **hemat budget tapi kualitas bangunan tetap kokoh dan berstandar SNI resmi**, ini dia resep kombinasi paling efisien dari Kencana: 💡💰\n\n1. 🏠 **Penutup Atap Hemat**: Gunakan **Atap Spandek KR-5** atau **Ecospan (Lebar Efektif 1000 mm)**. Lebar lembarannya yang ekstra luas menghemat tumpukan overlap dan kebutuhan baut hingga 15-20%!\n2. 🏗️ **Rangka Kuda-Kuda Efisien**: Gunakan kombinasi **Kanal C75.65 Kencana Truss** dan **Reng U30.40**. Keduanya sudah lolos uji SNI 8399:2017 namun harganya sangat ramah anggaran perumahan subsidi/komersial.\n3. 🧮 **Cegah Material Terbuang**: Manfaatkan **Kalkulator Kencana** untuk menghitung batang secara presisi sesuai ukuran denah agar nol material terbuang (*zero waste*)!\n\nMau MiCan bantu buatkan simulasi hitungan kebutuhannya sekarang? Cukup sebutkan ukuran panjang x lebar rumahnya ya Kak! 😊`,
      suggestions: ['Buka Kalkulator Kencana 🧮', 'Lihat Spesifikasi Spandek 📖', 'Hubungi Telemarketing WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.12. DISKUSI: Kanopi / Carport / Garasi Depan Rumah
  // ─────────────────────────────────────────────
  if (
    /\b(kanopi|canopy|carport|garasi|awning|atap parkir|depan rumah)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `For modern, aesthetic, and durable **canopies & carports**, Kencana offers premium solutions, Kak! 🚗🏠\n\n1. 🏗️ **Framing Options**:\n   - **Hollow Maxi Kencana (40x40 & 20x40 mm)**: Clean square pipe look with no exposed flanges—perfect for minimalist trellis slats.\n   - **Kanal C (C75)**: For heavy-duty wide-span cantilever canopies.\n2. 🏠 **Roof Covering**:\n   - **Stone-Coated Metal Tiles**: Dampens heavy rain noise right outside your front porch.\n   - **Boltless Ecoclip**: Sleek modern look with zero screw penetrations.\n   - **Spandek KR-5**: Fast installation and cost-effective.\n\nWhat are the planned dimensions of your canopy (e.g. 3x5 m, 4x6 m)? MiCan can calculate the required framing! 😊`,
        suggestions: ['Calculate Canopy Materials 🧮', 'Hollow Maxi Specs 📖', 'Contact Telemarketing WA 💬']
      }
    }
    return {
      reply: `Untuk **kanopi carport atau garasi depan rumah** yang estetik, kokoh, dan rapi, MiCan punya rekomendasi terbaik dari Kencana nih Kak: 🚗🏠\n\n1. 🏗️ **Pilihan Rangka Kanopi**:\n   - **Hollow Maxi Kencana (Ukuran 40x40 & 20x40 mm)**: Bentuk pipa kotak persegi yang sangat lurus dan rapi tanpa sayap profil terbuka. Cocok banget untuk model kanopi minimalis modern atau kisi-kisi para-para.\n   - **Kanal C (C75 Kencana Truss)**: Untuk bentang kanopi yang lebih lebar dan kokoh.\n2. 🏠 **Pilihan Penutup Atap Kanopi**:\n   - **Genteng Metal Pasir**: Meredam suara hujan lebat di depan teras rumah agar tidak berisik bergemuruh.\n   - **Ecoclip (Atap Tanpa Baut)**: Tampilan super clean dan bebas bocor.\n   - **Spandek KR-5 Colorbond**: Desain modern dengan pilihan warna serasi fasad rumah.\n\nBerapa perkiraan ukuran kanopi yang mau dibuat (misal 3x5 m atau 4x6 m)? MiCan bantu hitungkan kebutuhan rangkanya ya! 😊`,
      suggestions: ['Hitung Kebutuhan Kanopi 🧮', 'Lihat Hollow Maxi Plafon 📖', 'Hubungi Telemarketing WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.13. DISKUSI: Cara Membedakan Produk Kencana Asli vs Palsu (Ciri Keaslian / SNI)
  // ─────────────────────────────────────────────
  if (
    /\b(asli|palsu|ori|original|tiruan|ciri-ciri|membedakan|tanda asli|cek keaslian|barcode|cap|marking|fake|authentic)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `Here is how to easily identify **GENUINE KENCANA Indonesia** products (*"Kualitas Pasti, Tidak Tipu-Tipu"*), Kak! 🔍🛡️\n\n1. 🔤 **Embossed KENCANA® Logo**: The official "KENCANA®" brand name is permanently embossed into the steel profile along every piece.\n2. 🏷️ **Complete Inkjet Marking**: Printed on each piece: production code, manufacturing date, genuine thickness (BMT/TCT), and certified SNI 8399:2017 markings.\n3. 📐 **Double Chevron Stiffeners**: Genuine Kencana C75 has distinctive double stiffener ribs along the back and full 90° inward lips.\n4. 🔒 **Patented Asymmetrical Batten**: Reng Kencana features an exclusive asymmetric locking slope to prevent tile slippage.\n\nAlways purchase from authorized Kencana distributors to guarantee 100% genuine quality! 😊`,
        suggestions: ['Find Official Branches 📍', 'View Product Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Biar tidak tertipu produk abal-abal, ini dia **4 Ciri Utama Produk KENCANA Asli Berstandar SNI** (*"Kualitas Pasti, Tidak Tipu-Tipu"*), Kak: 🔍🛡️\n\n1. 🔤 **Embossing Tulisan KENCANA® Timbul**: Pada setiap batang Kanal C, Reng, Hollow, maupun atap terdapat embos timbul resmi bertuliskan *"KENCANA®"* di sepanjang profil.\n2. 🏷️ **Inkjet Marking Lengkap**: Terdapat cap printing resmi berupa kode produksi, tanggal pembuatan, ketebalan nyata tanpa manipulasi (BMT/TCT), dan logo standar SNI 8399:2017.\n3. 📐 **Rusuk Pengaku Ganda (Chevron Stiffener)**: Punggung Kanal C75 Kencana memiliki rusuk pengaku ganda dan kedua bibirnya menekuk 90° sempurna untuk kekakuan maksimal.\n4. 🔒 **Inovasi Reng Asimetris**: Reng Kencana memiliki bentuk sayap asimetris yang sudah dipatenkan untuk mengunci genteng agar tidak melorot.\n\nPastikan selalu membeli di cabang atau distributor resmi Kencana ya Kak! Mau MiCan bantu cek distributor resmi di kota Kakak? 📍`,
      suggestions: ['Cek Cabang & Toko Resmi 📍', 'Lihat Katalog Produk 📖', 'Hubungi Halo KENCANA WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.14. DISKUSI: Pilihan Warna & Gaya Arsitektur (Minimalis, Japandi, Scandinavian, Klasik)
  // ─────────────────────────────────────────────
  if (
    /\b(japandi|scandinavian|monokrom|klasik|industrial|konsep rumah|gaya rumah|cat atap|estetika fasad|desain rumah)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `Here are architectural roof styling recommendations from Kencana for your home concept, Kak! 🎨🏡\n\n1. 🖤 **Japandi / Scandinavian / Modern Minimalist**:\n   - Best Match: **Hitam Karang (Black) or Hitam Arjuno** (Genteng Metal Pasir Rocky or Boltless Ecoclip).\n2. 🌿 **Tropical Modern / Nature Concept**:\n   - Best Match: **Coklat Toraja (Earth Tone) or Hijau Borneo / Lumut**.\n3. 🏰 **Classic & Stately Luxury**:\n   - Best Match: **Merah Merapi or Merah Carita**.\n4. 🏭 **Industrial Minimalist**:\n   - Best Match: **Natural Silver Zincalume** (KR-5 Spandek or Ecospan).\n\nAll colors are UV-fade resistant and weather-proof!\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Color Catalog 🎨', 'Calculate Roof Materials 🧮', 'Contact Telemarketing WA 💬']
      }
    }
    return {
      reply: `Ini dia panduan paduan warna atap Kencana yang paling pas dengan gaya arsitektur rumah impian Kakak: 🎨🏡\n\n1. 🖤 **Konsep Japandi / Scandinavian / Minimalis Monokrom**:\n   - Paduan Terbaik: **Hitam Karang** (Genteng Metal Pasir Rocky/Cakra) atau **Hitam Arjuno** (Atap Tanpa Baut Ecoclip). Tampilannya tegas, bersih, dan sangat berkelas.\n2. 🌿 **Konsep Tropis Modern / Natural**:\n   - Paduan Terbaik: **Coklat Toraja** (nuansa kayu alami) atau **Hijau Borneo / Lumut** yang menyatu harmonis dengan taman rumah.\n3. 🏰 **Konsep Klasik Megah**:\n   - Paduan Terbaik: **Merah Merapi** (Genteng Pasir) atau **Merah Carita** untuk kesan hangat dan agung.\n4. 🏭 **Konsep Industrial Modern**:\n   - Paduan Terbaik: **Natural Silver Zincalume** atau abu-abu gelap pada profil Spandek KR-5.\n\nSemua warna Kencana tahan paparan sinar UV matahari ekstrem dan tidak mudah kusam!\n👉 [Buka Katalog Resmi Kencana](/katalog)\n\nKira-kira nuansa fasad rumah Kakak mau bernuansa gelap elegan atau hangat nih? 😊`,
      suggestions: ['Lihat Katalog Warna 🎨', 'Hitung Kebutuhan Atap 🧮', 'Hubungi Telemarketing WA 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 2.15. DISKUSI: Diskon Proyek, Pembelian Jumlah Banyak, Kontraktor / Pemborong
  // ─────────────────────────────────────────────
  if (
    /\b(diskon proyek|potongan harga|beli banyak|partai besar|kontraktor|pemborong|tender|harga grosir|agen|reseller|developer)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `For **project discounts, volume purchasing, and contractor/developer partnerships**, KENCANA provides specialized pricing and direct factory support, Kak! 💼📈\n\nBenefits for projects & contractors:\n1. 💰 **Special Volume Discounts**: Tailored pricing based on total BOQ volume.\n2. 🚚 **Direct Jobsite Delivery**: Coordinated logistics from our manufacturing plants across Indonesia.\n3. 📜 **Mill Certificate & SNI Compliance**: Official lab certification letters provided for project inspection and handover.\n\nPlease connect directly with our **Halo KENCANA Project Desk via WhatsApp**. Your chat history will be automatically forwarded so our team can provide your quotation immediately! 😊\n\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Contact Halo KENCANA WA 💬', 'View Product Catalog 📖', 'Find Nearest Branches 📍']
      }
    }
    return {
      reply: `Untuk **diskon proyek perumahan, kontraktor, pemborong, maupun pembelian partai besar**, KENCANA siap memberikan penawaran harga khusus (*special project pricing*) langsung dari pabrik, Kak! 💼📈\n\nKeuntungan pengadaan proyek bersama Kencana:\n1. 💰 **Diskon Khusus Volume Proyek**: Penawaran harga bersaing sesuai rincian volume BOQ material Kakak.\n2. 🚚 **Pengiriman Langsung ke Lokasi Proyek**: Didukung jaringan armada pabrik dan depo Kencana di berbagai kota.\n3. 📜 **Dokumen Mill Certificate & SNI**: Kami menyediakan Surat Jaminan Mutu dan hasil uji lab resmi untuk kelengkapan administrasi tender proyek.\n\nKakak bisa langsung konsultasikan daftar kebutuhan proyek ke **Tim Halo KENCANA via WhatsApp**. Riwayat chat ini otomatis terlampir sehingga tim kami langsung tanggap! 😊\n\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Hubungi Halo KENCANA WA 💬', 'Lihat Katalog Produk 📖', 'Cek Lokasi Cabang 📍']
    }
  }

  // ─────────────────────────────────────────────
  // 2.16. DISKUSI: Pengiriman Luar Kota & Luar Pulau
  // ─────────────────────────────────────────────
  if (
    /\b(kirim ke luar|luar pulau|luar kota|pengiriman|ongkir|ekspedisi|seluruh indonesia|bisa kirim)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `**KENCANA** serves delivery across **all regions of Indonesia**, from Sabang to Merauke, Kak! 🚢🚚\n\nOur distribution network includes:\n- 🏭 **Manufacturing Plants**: Mojokerto, Bogor, Makassar, Semarang, and Bandung.\n- 📍 **Nationwide Depots & Dealers**: Major hubs in Surabaya, Jakarta, Medan, Palembang, Bali, Balikpapan, Banjarmasin, Manado, and more.\n- 📦 **Project Logistic Coordination**: Material bundles are packaged with protective wrapping to prevent transit scratches.\n\nConnect with our logistics sales desk for delivery schedules and shipping terms:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n👉 [Find Kencana Branches & Distributors](/distributor-kencana)`,
        suggestions: ['Contact Logistics WA 💬', 'Find Branches 📍', 'View Product Catalog 📖']
      }
    }
    return {
      reply: `Tentu bisa banget Kak! **KENCANA Indonesia** melayani pengiriman produk baja ringan dan atap ke **seluruh pelosok Indonesia**! 🚢🚚\n\nJaringan pengiriman kami sangat luas:\n- 🏭 **Pabrik Manufaktur**: Terletak di Mojokerto, Bogor, Makassar, Semarang, dan Bandung.\n- 📍 **Puluhan Cabang & Depo Resmi**: Tersebar di Jawa, Sumatera (Medan, Palembang, Lampung), Bali-Nusa Tenggara, Kalimantan (Balikpapan, Banjarmasin, Pontianak), dan Sulawesi (Makassar, Manado).\n- 📦 **Pengemasan Aman**: Setiap bundel baja ringan dan atap dikemas dengan standar perlindungan tinggi agar tiba di proyek tanpa cacat/penyok.\n\nMau MiCan bantu cek estimasi pengiriman dan cabang terdekat ke lokasi proyek Kakak? Silakan chat langsung tim Halo Kencana yaa:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n👉 [Cek Lokasi Cabang & Distributor Kencana](/distributor-kencana)`,
      suggestions: ['Hubungi Halo KENCANA WA 💬', 'Cek Lokasi Cabang 📍', 'Lihat Katalog Produk 📖']
    }
  }

  // 3. Multi-turn Follow-up: User menyetujui tawaran hitung kebutuhan ("hitungkan", "hitungin", "mau", "iya tolong", "kalkulator", dll)
  const isDirectCalculationRequest = /^(hitungkan|hitungin|tolong hitungkan|tolong hitungin|bantu hitung|mau hitung|mau dihitungin|iya hitungkan|boleh hitungkan|kalkulator|kalkulator kencana|hitung kebutuhan|buka kalkulator)\b/i.test(lower)
  const isAgreeingToCalculate = askedAboutCalculation && /^(iya|mau|boleh|tolong|siap|mau dong|iya dong|bantu|bantu hitung|hitung|hitungkan|hitungin|ok|oke|sip|kalkulator|buka kalkulator)\b/i.test(lower)

  if (isDirectCalculationRequest || isAgreeingToCalculate) {
    const sizeMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:m|meter)?\s*[xX*]\s*(\d+(?:[.,]\d+)?)/) ||
      lower.match(/luas\s*(?:atap|bangunan)?\s*(\d+(?:[.,]\d+)?)\s*(?:m2|meter|m persegi)?/) ||
      lower.match(/tipe\s*(\d+)/)

    let sizeDesc = ''
    if (sizeMatch) {
      if (sizeMatch[2]) {
        const p = sizeMatch[1].replace(',', '.')
        const l = sizeMatch[2].replace(',', '.')
        const luas = Math.round(parseFloat(p) * parseFloat(l))
        sizeDesc = `ukuran **${p}x${l} meter** (perkiraan luas dasar **~${luas} m²**)`
      } else {
        sizeDesc = `spesifikasi/luas **${sizeMatch[1]}**`
      }
    }

    if (isEnglish) {
      return {
        reply: `Awesome, Kak! For ${sizeDesc ? 'a building with ' + sizeDesc : 'accurate material estimation'}, to ensure the calculation is 100% precise, structurally safe, and zero-waste according to your specific roof pitch angle and shape (Gable, Hip, or Flat Slope), please calculate directly using the **KENCANA Lightweight Steel Calculator**! 🧮✨\n\n👉 **[Open Lightweight Steel Calculator](/kalkulator-kencana)**\n\nOn the Kencana Calculator page, you can:\n- 📐 Select your roof design (Gable, Hip, or Lean-to/Flat Slope) and adjust the slope angle (°)\n- 🏗️ Get instant automated itemization for **Kanal C (C75 Kencana Truss)**, **Asymmetrical Battens (Reng)**, SDS screws, and roof coverings (Spandek / Stone-Coated Metal Tiles)\n- 📄 **Download a comprehensive estimation report in PDF format** for your contractor or project budget!\n\nIf you have architectural blueprints or require an engineered structural review, our technical team is ready to assist via WhatsApp:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Open Calculator 🧮', 'Contact Halo KENCANA WhatsApp 💬', 'View Product Catalog 📖']
      }
    }
    return {
      reply: `Mantap Kak! Untuk bangunan dengan ${sizeDesc ? sizeDesc : 'ukuran tersebut'}, agar estimasi kebutuhan materialnya benar-benar presisi, aman secara struktur SNI, dan tidak ada bahan terbuang (*zero-waste*), perhitungannya silakan langsung dilakukan di **Kalkulator Kencana** yaa! 🧮✨\n\n👉 **[Buka Halaman Kalkulator Kencana](/kalkulator-kencana)**\n\nDi halaman Kalkulator Kencana, Kakak bisa:\n- 📐 Memilih model atap (Pelana, Limasan, atau Miring Landai) serta mengatur sudut kemiringannya (°)\n- 🏗️ Mengetahui jumlah batang **Kanal C (C75 Kencana Truss)**, **Reng Asimetris**, baut sekrup SDS, hingga lembaran penutup atap (Spandek / Genteng Metal) secara otomatis dan presisi\n- 📄 **Download langsung laporan estimasi kebutuhan material dalam format PDF** untuk acuan mandor atau RAB proyek!\n\nJika Kakak memiliki denah gambar arsitektur khusus atau membutuhkan asistensi perhitungan struktur dari tim teknis Kencana, silakan konsultasi langsung via WhatsApp yaa:\n👉 [Hubungi Tim Teknis Halo KENCANA](https://wa.me/6281131158000)`,
      suggestions: ['Buka Kalkulator Kencana 🧮', 'Konsultasi Tim Teknis WA 💬', 'Lihat Katalog Produk 📖']
    }
  }

  // 4. Multi-turn Follow-up: User memilih opsi lihat warna atau bertanya tentang pilihan warna
  if (
    (askedAboutColorOrCatalog && /^(katalog|warna|warnanya|lihat warna|katalog warnanya|lihat katalog|katalog warna)\b/i.test(lower)) ||
    /\b(warna|warnanya|pilihan warna|color|warna apa|warna apa aja)\b/i.test(lower)
  ) {
    if (isEnglish) {
      return {
        reply: `Here are the official color choices for Kencana roofing, Kak! 🎨✨\n\n1. 🧱 **Stone-Coated Metal Tiles (Rocky / Tora-Tora / Classic 2x4)**:\n   - Natural volcanic stone colors: **Merah Merapi (Red), Hitam Karang (Black), Coklat Toraja (Brown), Hijau Lumut (Green), Biru Pasifik (Blue)**.\n\n2. 🏠 **Colorbond Corrugated Sheets (KR-3, KR-5, Ecospan)**:\n   - Premium colors: **Merah Carita, Biru Bromo, Hijau Borneo, Coklat Toraja, Hitam Arjuno, Kuning Kanari, Putih Mutiara**, and **Natural Silver Zincalume**.\n\nAll colors are UV-fade resistant and weather-proof!\nExplore visual samples in our catalog:\n👉 [Open Official Kencana Catalog](/katalog)\n\nWhich color tone matches your home best? 😊`,
        suggestions: ['View Product Catalog 📖', 'Calculate Roof Materials 🧮', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Ini dia pilihan warna cantik untuk atap Kencana ya Kak! 🎨✨\n\n1. 🧱 **Genteng Metal Pasir Kencana (Rocky / Tora-Tora / Klasik 2x4)**:\n   - Warna batuan alam vulkanik: **Merah Merapi, Hitam Karang, Coklat Toraja, Hijau Lumut, Biru Pasifik**.\n\n2. 🏠 **Atap Spandek Colorbond Kencana (KR-3, KR-5, Ecospan)**:\n   - Warna premium: **Merah Carita, Biru Bromo, Hijau Borneo, Coklat Toraja, Hitam Arjuno, Kuning Kanari, Putih Mutiara**, serta **Natural Silver Zincalume**.\n\nSemua warnanya cerah, awet, dan tahan pudar dari paparan sinar UV matahari ekstrem!\nLihat visual warna lengkapnya di katalog:\n👉 [Buka Katalog Resmi Kencana](/katalog)\n\nKira-kira Kakak paling suka nuansa warna yang mana nih? 😊`,
      suggestions: ['Lihat Katalog Produk 📖', 'Hitung Kebutuhan Atap 🧮', 'Hubungi Halo KENCANA 💬']
    }
  }

  // 5. Rekomendasi Atap Rumah Minimalis / Ide Desain Atap / Konsultasi Atap (ID & EN)
  if (
    (/\b(cocok|rekomendasi|rekomen|saran|ide|bagus mana|bagusan mana|mending mana|bingung|pilih mana|bagus buat|cocok buat|minimalis|konsultasi|konsul|recommend|recommendation|advice|best for|ideal for)\b/i.test(lower) &&
     /\b(atap|genteng|rumah|bangunan|kanopi|roof|roofing|house|home|building|canopy)\b/i.test(lower)) ||
    lower.includes('atap apa yg cocok') ||
    lower.includes('atap apa yang cocok') ||
    lower.includes('atap buat rumah') ||
    lower.includes('konsultasi atap') ||
    lower.includes('konsul atap') ||
    lower.includes('roof recommendation') ||
    lower.includes('roof for minimalist') ||
    lower.includes('ada ide')
  ) {
    if (isEnglish) {
      return {
        reply: `For a **modern minimalist house**, here are the top 3 aesthetic and durable roofing options from Kencana, Kak! 😊\n\n1. 🏠 **Kencana Stone-Coated Metal Tiles (Rocky / Cakra Minimalist)**:\n   - **Clean & Elegant**: Modern profile giving a premium architectural look.\n   - **Cool & Quiet**: Volcanic stone granules dampen heavy rain noise and absorb solar heat.\n   - **Lightweight**: Only ~1/6 of concrete tiles, much safer for structure and earthquake resistance!\n\n2. 🔒 **Kencana Boltless Ecoclip / Ecosnap (Concealed Clip System)**:\n   - **100% Leak-Proof**: Zero screw penetrations on sheet surface.\n   - **Ultra-Modern**: Flat, clean lines perfect for low-pitch minimalist roofs.\n\n3. 🌧️ **Spandek KR-5 (5 Precision Ribs)**:\n   - Sharp modern ridges with anti-capillary overflow protection.\n\nDo you prefer the cool volcanic stone tile look, or the sleek flat look of boltless roofing, Kak? 😊`,
        suggestions: ['Stone Coated Tile Specs 🧱', 'Boltless Ecoclip Specs 🔒', 'Calculate Roof Materials 🧮']
      }
    }
    return {
      reply: `Wah pas banget nih Kak! Untuk **rumah bergaya minimalis modern**, MiCan punya 3 opsi favorit yang paling estetik, adem, dan terbukti awet dari Kencana: 😊\n\n1. 🏠 **Genteng Metal Pasir Kencana (Tipe Rocky / Cakra Minimalis)**:\n   - **Tampilan Mewah & Modern**: Pola kotaknya tegas, sangat serasi dengan fasad rumah minimalis masa kini.\n   - **Adem & Tidak Berisik**: Dilapisi batuan vulkanik alami yang efektif meredam gemuruh air hujan dan memantulkan panas matahari.\n   - **Ringan & Aman**: Hanya ~1/6 bobot genteng beton, struktur kuda-kuda jauh lebih aman dan ramah gempa!\n\n2. 🔒 **Atap Tanpa Baut Ecoclip / Ecosnap (Sistem Klip Tersembunyi)**:\n   - **100% Bebas Bocor**: Sistem jepit rahasia tanpa lubang baut tembus di atas atap.\n   - **Desain Sangat Clean**: Cocok banget untuk atap miring landai khas rumah arsitek minimalis.\n\n3. 🌧️ **Atap Spandek KR-5 (5 Gelombang Presisi)**:\n   - Garis gelombang trapesium tegas dengan talang anti-kapiler pencegah rembes.\n\nKakak lebih suka tampilan genteng berpasir yang adem atau model plat atap minimalis yang clean nih? Mau yang tahan panas dan tidak berisik pas hujan? 😊`,
      suggestions: ['Katalog Genteng Metal 📖', 'Atap Tanpa Baut Ecoclip 🔒', 'Hitung Kebutuhan Atap 🧮']
    }
  }

  // 6. Rekomendasi Atap Adem & Meredam Suara Hujan
  if (/\b(adem|dingin|panas|tidak panas|ga panas|gak panas|anti panas|berisik|bising|suara hujan|hujan berisik|redam panas|redam suara|cool|heat|quiet|noisy|rain noise|soundproof)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `For a **cool, quiet, and comfortable roof during heavy rain and hot sunny days**, here are MiCan's top recommendations from Kencana: 😊\n\n1. 🏠 **Kencana Stone-Coated Metal Tiles (Rocky / Tora-Tora / Classic 2x4)**:\n   - Coated with **natural volcanic stone chips** that drastically dampen rain noise.\n   - Natural stone reflects solar heat radiation, keeping interiors naturally cooler.\n   - Ultra-lightweight (~1/6 of concrete tiles), significantly safer for the truss structure!\n\n2. 🛡️ **Air Clad Insulation Kencana**:\n   - Double aluminium foil bubble insulation blocking up to 95% of solar radiant heat.\n\n3. 🌧️ **Spandek KR-5 with Insulation**:\n   - Modern trapezoidal profile with anti-capillary overflow grooves.\n\nWould you like MiCan to help estimate your roof material requirements or view the color catalog? 😊`,
        suggestions: ['Stone Coated Tile Specs 📖', 'Calculate Roof Materials 🧮', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Wah pas banget nih Kak! Untuk atap rumah yang **adem, nyaman, dan tidak berisik saat hujan lebat**, MiCan punya rekomendasi terbaik dari Kencana:\n\n1. 🏠 **Genteng Metal Pasir Kencana (Rocky / Tora-Tora / Klasik 2x4)**:\n   - Dilapisi **batuan vulkanik alami** yang efektif meredam gemuruh air hujan secara drastis.\n   - Lapisan batu alam juga memantulkan radiasi panas matahari, bikin ruangan di bawahnya jauh lebih sejuk.\n   - Bobot sangat ringan (~1/6 dari genteng beton), jadi struktur kuda-kuda jauh lebih aman dan awet!\n\n2. 🛡️ **Tambahan Insulasi Air Clad Kencana**:\n   - Lapisan aluminium foil bubble penahan panas matahari hingga 95% yang dipasang di bawah penutup atap.\n\n3. 🌧️ **Atap Spandek KR-5 + Insulasi**:\n   - Kalau Kakak suka model minimalis modern, spandek KR-5 Kencana yang dipadukan insulasi juga sangat recommended dan anti-tampias!\n\nMau coba hitung kebutuhan atapnya di Halaman Kalkulator Kencana atau lihat katalog warnanya dulu nih Kak? 😊`,
      suggestions: ['Buka Kalkulator Kencana 🧮', 'Katalog Genteng Metal 📖', 'Hubungi Halo KENCANA 💬']
    }
  }

  // 7. Rekomendasi Atap Bebas Bocor / Atap Landai / Tanpa Baut
  if (/\b(bocor|anti bocor|bebas bocor|rembes|rembesan|tampias|landai|atap landai|tanpa baut|ecoclip|ecosnap|leak|leakage|waterproof|low pitch|boltless|screwless)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `For zero-leakage roofing or low-pitch roof designs, here are MiCan's top solutions! 💡\n\n1. 🔒 **Kencana Boltless Ecoclip / Ecosnap (Concealed Clip Fixing)**:\n   - **100% Leak-Proof**: Installed using hidden locking clips with ZERO screw penetrations through the sheet surface!\n   - Ideal for modern architectural roofs with gentle slope angles (low pitch) and extreme storm resistance.\n\n2. 🌊 **Spandek KR-5 Kencana**:\n   - Engineered with anti-capillary overflow channels along sheet overlaps, stopping wind-driven rain penetration.\n\nSay goodbye to roof leaks for good, Kak! Would you like to consult our engineering desk for structural guidance? 😊`,
        suggestions: ['Concealed Ecoclip Specs 📖', 'Contact Halo KENCANA WhatsApp 💬', 'Calculate Materials 🧮']
      }
    }
    return {
      reply: `Untuk masalah atap bocor atau atap sudut landai, tenang Kak, MiCan punya solusinya! 💡\n\n1. 🔒 **Atap Tanpa Baut Ecoclip / Ecosnap Kencana (Concealed Fixing)**:\n   - **100% Bebas Bocor**: Dipasang dengan sistem jepit klip tersembunyi TANPA melubangi lembaran atap dengan sekrup sama sekali!\n   - Sangat ideal untuk atap model minimalis atau kemiringan landai (low pitch), serta tahan terhadap terpaan angin kencang.\n\n2. 🌊 **Atap Spandek KR-5 Kencana**:\n   - Memiliki talang anti-kapiler di setiap sambungan gelombangnya, mencegah air hujan merembes atau tampias saat hujan deras disertai angin.\n\nDijamin bikin rumah tenang dan bebas repot nambal atap Kak! Mau MiCan sambungkan ke tim teknis untuk konsultasi denah atapnya? 😊`,
      suggestions: ['Buka Katalog Resmi 📖', 'Konsultasi via WhatsApp 💬', 'Hitung Kebutuhan Atap 🧮']
    }
  }

  // 8. Ketahanan Karat, Rayap & Daya Tahan
  if (/\b(karat|anti karat|tahan karat|karatan|korosi|rayap|anti rayap|tahan rayap|awet|tahan lama|bisa tahan berapa|kuat ga|awet ga|rust|corrosion|termite|durable|longevity)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `KENCANA lightweight steel is guaranteed **exceptionally durable, rust-resistant, and 100% termite-proof for a lifetime**, Kak! 👍\n\nWhy does Kencana last for decades?\n1. 🛡️ **Premium Zinc-Aluminium Alloy (Galvalume / Zincalume)** conforming to SNI 8399:2017 & SNI 4096.\n2. 💪 **High Tensile G550 Steel** with yield strength of 5,500 kg/cm².\n3. 🐜 **Termite-Proof & Fire-Resistant** without rot or shrinkage.\n4. 🔩 **Kencana SDS Fasteners with Ruspert Coating** passed 1,000-Hour Salt Spray Test (SST).\n\nFeel free to ask MiCan more about product specifications! 😊`,
        suggestions: ['KENCANA Advantages ✨', 'View Product Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Baja ringan KENCANA dijamin **super awet, tahan karat, dan 100% anti rayap seumur hidup**, Kak! 👍\n\nKenapa Kencana bisa seawet itu?\n1. 🛡️ **Lapisan Zinc-Aluminium (Galvalume / Zincalume)**:\n   - Diproduksi berstandar SNI 8399:2017 & SNI 4096 dengan lapisan anti-korosi optimal yang melindungi baja dari karat hingga puluhan tahun.\n2. 💪 **Baja Mutu Tinggi High Tensile G550**:\n   - Memiliki kuat tarik hingga 5.500 kg/cm², kuat menahan beban genteng dan terpaan angin badai.\n3. 🐜 **Bebas Rayap & Tahan Api**:\n   - Beda dengan kayu yang bisa keropos dimakan rayap atau lapuk terkena lembap, baja ringan Kencana bebas perawatan seumur hidup.\n4. 🔩 **Baut SDS Ruspert Coating Kencana**:\n   - Baut sekrup Kencana sudah lolos uji ketahanan garam 1.000 Jam Salt Spray Test (SST), jadi sambungannya tidak cepat karatan.\n\nAda yang mau Kakak tanyakan lagi seputar ketahanan produk Kencana? 😊`,
      suggestions: ['Keunggulan KENCANA ✨', 'Lihat Katalog Produk 📖', 'Hubungi Halo KENCANA 💬']
    }
  }

  // 9. Pemasangan / Cara Pasang / Aplikator
  if (/\b(pasang|pemasangan|cara pasang|masang|aplikator|tukang|susah ga|gampang ga|ribet ga|install|installation|how to install|applicator)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `Installing KENCANA lightweight steel is engineered to be fast, precise, and practical, Kak! 🛠️\n\nKey advantages during installation:\n1. 📐 **High Dimensional Precision**: Kanal C and Reng pieces are consistently straight without warping.\n2. 🔒 **Patented Asymmetrical Batten**: Holds tiles tightly so they don't slide when stepped on by workers.\n3. 👷 **Certified Applicator Network**: If you need certified lightweight steel installers in your city, our Halo KENCANA team can connect you with trusted professionals!\n\nWould you like MiCan to connect you with our team on WhatsApp? 😊`,
        suggestions: ['Contact Halo KENCANA WhatsApp 💬', 'Open Calculator 🧮', 'Find Branches 📍']
      }
    }
    return {
      reply: `Pemasangan baja ringan KENCANA itu sangat praktis dan presisi, Kak! 🛠️\n\nBeberapa poin penting pemasangan:\n1. 📐 **Presisi Tinggi**: Dimensi Kanal C dan Reng Kencana sangat konsisten dan lurus tanpa lendutan, memudahkan tukang memasang kuda-kuda dengan rapi.\n2. 🔒 **Reng Asimetris Inovatif**: Memudahkan pengait genteng terpasang kuat dan tidak mudah melorot saat diinjak tukang.\n3. 👷 **Jaringan Aplikator Resmi Kencana**: Jika Kakak membutuhkan jasa tukang atau aplikator bersertifikat yang terbiasa memasang produk Kencana dengan standar keamanan tinggi, tim Halo KENCANA siap membantu merekomendasikan di kota Kakak!\n\nMau MiCan bantu sambungkan ke tim Halo Kencana untuk info aplikator terdekat? 😊`,
      suggestions: ['Hubungi Halo KENCANA WhatsApp 💬', 'Buka Kalkulator Baja Ringan 🧮', 'Cek Cabang Terdekat 📍']
    }
  }

  // 10. Kompetitor (Dijawab ramah & positif)
  if (/\b(taso|cilegon steel|bluescope|lysaght|prima truss|merek lain|merk lain|baja ringan lain|competitor|kompetitor)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `Well, MiCan doesn't have detailed info on other brands! 😅 However, when it comes to official **KENCANA Indonesia** products, quality is 100% guaranteed!\n\nKENCANA is the pioneer of SNI lightweight steel in Indonesia since 1991 with our certified promise *"Kualitas Pasti, Tidak Tipu-Tipu"* (guaranteed thickness & High Tensile G550 steel).\n\nExplore our official product catalog:\n👉 [Open Official Kencana Catalog](/katalog)\n\nOr ask MiCan for the best KENCANA recommendation for your building! Would you like to check roof truss or roofing sheets? 😊`,
        suggestions: ['KENCANA Advantages ✨', 'View Product Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Wah, kalau untuk merk lain MiCan kurang paham nih Kak 😅. Tapi kalau produk resmi **KENCANA Indonesia**, MiCan jamin kualitasnya juara!\n\nKENCANA adalah pelopor baja ringan SNI di Indonesia sejak 1991 dengan komitmen jaminan mutu *"Kualitas Pasti, Tidak Tipu-Tipu"* (baja High Tensile G550 asli dan ketebalan presisi berstandar SNI 8399:2017).\n\nYuk intip jajaran produk unggulan Kencana:\n👉 [Buka Katalog Resmi Kencana](/katalog)\n\nAtau kalau Kakak mau tanya produk Kencana yang paling cocok buat bangunan Kakak, MiCan siap bantu rekomendasiin lho! Mau pakai buat atap rumah atau kanopi nih Kak? 😊`,
      suggestions: ['Keunggulan KENCANA ✨', 'Lihat Katalog Produk 📖', 'Hubungi Halo KENCANA 💬']
    }
  }

  // 11. Perbedaan Reng vs Kanal C (C-Channel vs Batten)
  if (
    (/\b(beda|bedanya|perbedaan|difference|vs|bandingkan|dibanding|bagusan mana|mending mana)\b/i.test(lower) && /\b(reng|batten)\b/i.test(lower) && /\b(kanal|c75|c100|truss|c-channel)\b/i.test(lower)) ||
    (/\b(reng|batten)\b/i.test(lower) && /\b(kanal|c75|truss)\b/i.test(lower) && (lower.includes('apa beda') || lower.includes('beda apa') || lower.includes('sama gak') || lower.includes('bagusan mana') || lower.includes('mending mana')))
  ) {
    if (isEnglish) {
      return {
        reply: `To make it easy to understand, here are the **Key Differences between Kanal C (Truss Beam) and Kencana Reng (Roof Batten)**, Kak: 😊\n\n1. 🏗️ **Shape & Profile Geometry**:\n   - **Kanal C (C75/C100)**: Upright "C" shape profile (75mm or 100mm web height) with **90° inward lips** and double chevron stiffeners.\n   - **Reng Kencana (U30/U32)**: Low trapezoidal top-hat profile (~30mm high) with two outward screw flanges.\n2. 🛠️ **Structural Function**:\n   - **Kanal C**: Primary structural frame (trusses, rafters, and columns) carrying the entire roof weight.\n   - **Reng**: Mounted horizontally on top of rafters to hold and interlock roof tiles/sheets. Kencana's **Asymmetric Batten** slope locks tiles firmly to prevent slippage.\n3. 📏 **Thickness (TCT)**:\n   - **Kanal C**: 0.60 mm - 1.00 mm.\n   - **Reng**: 0.40 mm - 0.45 mm.\n\n💡 *MiCan's Tip*: Both work together as a complete structural system! Use Kanal C as trusses and Reng as battens for a rock-solid roof! 👍\n\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog 📖', 'Calculate Roof Materials 🧮', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Biar gampang dipahami, ini dia **Perbedaan Utama antara Kanal C (Kencana Truss) dan Reng Kencana** ya Kak: 😊\n\n1. 🏗️ **Bentuk Profil & Geometri**:\n   - **Kanal C (C75/C100)**: Balok bentuk huruf "C" tegak (tinggi 75 mm atau 100 mm) dengan kedua bibir ujung menekuk ke dalam 90° dan rusuk pengaku ganda di punggungnya.\n   - **Reng Kencana (U30/U32)**: Profil topi trapesium ceper (tinggi ~30-32 mm) dengan sayap samping menjulur ke luar tempat sekrup.\n\n2. 🛠️ **Fungsi di Rangka Atap**:\n   - **Kanal C**: Berperan sebagai struktur utama (kuda-kuda, kasau/rafter, balok gording) yang menopang seluruh beban atap.\n   - **Reng**: Dipasang melintang di atas kasau sebagai dudukan dan kaitan langsung genteng/spandek. *Reng Asimetris Kencana* punya sayap asimetris khusus yang mengunci genteng agar tidak melorot!\n\n3. 📏 **Ketebalan Bahan (TCT)**:\n   - **Kanal C**: Lebih tebal dan kokoh (0.60 mm s/d 1.00 mm).\n   - **Reng**: Lebih tipis dan fleksibel (0.40 mm s/d 0.45 mm).\n\n💡 *Tips dari MiCan*: Keduanya saling melengkapi ya Kak, jadi untuk rangka atap yang kokoh selalu gunakan kombinasi Kanal C sebagai kuda-kuda dan Reng Kencana sebagai dudukannya! 👍\n\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk 📖', 'Hitung Kebutuhan Atap 🧮', 'Hubungi Halo KENCANA 💬']
    }
  }

  // 12. Katalog Lengkap / "Jual apa aja" / "Ada produk apa" / "Produk kencana" / Slang: "spill produk"
  if (
    /\b(jual apa|produk apa|punya apa|ada apa|produknya apa|katalog|catalog|semua produk|all products|lini produk|daftar produk|macam-macam|ragam produk|barang apa|spill produk)\b/i.test(lower) ||
    (lower.includes('kencana') && (lower.includes('jual') || lower.includes('produk') || lower.includes('punya') || lower.includes('barang')))
  ) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Indonesia** provides complete, SNI-certified lightweight steel construction solutions, Kak! 😊\n\n1. 🏗️ **Roof Truss & Battens**:\n   - **Kanal C (C75 & C100)**: High Tensile G550 steel for primary roof framing.\n   - **Kencana Reng (U30 & U32)**: Battens with patented Asymmetrical tile-locking profile.\n2. 🏠 **Roofing & Walling Sheets**:\n   - **Spandek KR-3 & KR-5**: Precision trapezoidal ribs with anti-capillary leak barrier.\n   - **Ecospan (1000mm) & Ecotrim**: Extra-wide sheet coverage saving overlaps.\n   - **Ecoclip / Ecosnap**: 100% screwless, concealed clip leak-proof roof.\n3. 🧱 **Metal Roof Tiles**:\n   - **Stone-Coated Metal Tiles (Rocky, Tora-Tora, Classic 2x4)**: Volcanic stone chips dampening rain noise & solar heat.\n4. 🏢 **Floor Decking (Bondek)**:\n   - **Ecodeck 1000 & KF 620**: Structural composite floor deck saving concrete up to 15%.\n5. 🔨 **Ceiling & Partition Frames**:\n   - **Hollow Maxi (20x40 & 40x40 mm)**: Straight, termite-proof framing.\n6. 🚪 **Steel Doors**:\n   - Interior Doors (wood texture) & Bathroom Doors (100% water resistant).\n\nExplore full technical specifications in our catalog:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Difference between Reng & C-Channel 🤔', 'Calculate Roof Materials 🧮', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Lengkap banget Kak! **KENCANA Indonesia** (PT Kepuh Kencana Arum & PT Kencana Maju Bersama) memproduksi solusi konstruksi baja ringan SNI terlengkap sejak 1991:\n\n1. 🏗️ **Rangka Atap (Truss & Reng)**:\n   - **Kanal C (C75 & C100)**: Balok kuda-kuda utama dari baja High Tensile G550 presisi.\n   - **Reng Kencana (U30 & U32)**: Reng dudukan genteng dengan inovasi *Reng Asimetris* pengunci genteng anti-melorot.\n2. 🏠 **Penutup Atap Spandek & Gelombang**:\n   - **Atap Spandek KR-3 & KR-5**: Dilengkapi talang anti-kapiler pencegah rembes & tampias.\n   - **Ecospan (1000 mm) & Ecotrim**: Lebar efektif ekstra hemat lembaran.\n   - **Ecoclip / Ecosnap (Atap Tanpa Baut)**: 100% bebas bocor tanpa lubang sekrup tembus.\n3. 🧱 **Genteng Metal**:\n   - **Genteng Metal Pasir (Rocky, Tora-Tora, Klasik 2x4)**: Berlapis batuan vulkanik alami, adem dan tidak berisik saat hujan.\n4. 🏢 **Plat Cor Lantai (Floordeck / Bondek)**:\n   - **Ecodeck 1000 & KF 620**: Pengganti bekisting kayu, hemat volume cor beton hingga 15%.\n5. 🔨 **Plafon & Partisi**:\n   - **Hollow Maxi (20x40 & 40x40 mm)**: Rangka plafon presisi, tahan api, dan anti-rayap.\n6. 🚪 **Pintu Baja Ringan**:\n   - Pintu Ruangan motif kayu mewah & Pintu Kamar Mandi tahan air 100%.\n\nYuk intip katalog lengkapnya di sini Kak:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Bedanya Reng & Kanal C 🤔', 'Rekomendasi Atap Adem 🏠', 'Hitung Kebutuhan Atap 🧮']
    }
  }

  // 13. Harga / Biaya / Pricelist / Berapaan / Beli / Pesan / Slang: "spill harga", "bisikin harga"
  const isAskingPrice = (
    /\b(harga|harganya|biaya|biayanya|pricelist|price|cost|how much|berapaan|jual harga|beli di mana|spill harga|bisikin harga|kisaran harga|murah|mahal|diskon|promo|ongkir)\b/i.test(lower) ||
    (/\b(beli|pesan|order)\b/i.test(lower) && !/\b(bisa|cara)\b/i.test(lower)) ||
    ((lower.includes('berapa') || lower.includes('brp')) && (lower.includes('harga') || lower.includes('biaya') || lower.includes('rupiah') || lower.includes('rp') || (previousTopic !== '' && !lower.includes('batang') && !lower.includes('lembar') && !lower.includes('meter') && !lower.includes('panjang') && !lower.includes('lebar') && !lower.includes('ukuran'))))
  ) && !/\b(berapa\s*(?:batang|lembar|buah|biji|keping|roll|m2|meter)|butuh\s*berapa)\b/i.test(lower)

  if (isAskingPrice) {
    let contextNote = ''
    if (previousTopic === 'reng') contextNote = ' untuk **Reng Kencana**'
    else if (previousTopic === 'kanal_c') contextNote = ' untuk **Kanal C Kencana Truss**'
    else if (previousTopic === 'genteng') contextNote = ' untuk **Genteng Metal Pasir Kencana**'
    else if (previousTopic === 'atap') contextNote = ' untuk **Atap Spandek/Gelombang Kencana**'
    else if (previousTopic === 'bondek') contextNote = ' untuk **Floordeck Ecodeck 1000 Kencana**'

    if (isEnglish) {
      return {
        reply: `Official pricing for KENCANA lightweight steel${contextNote} varies depending on certified thickness (TCT/BMT), profile type, delivery location, and project volume, Kak.\n\nKENCANA guarantees certified genuine SNI thickness without compromise (*"Kualitas Pasti, Tidak Tipu-Tipu"*).\n\nBecause official pricing and project discounts are handled directly by our **Halo KENCANA Team**, please click the WhatsApp button below or in the chatbot header. Your consultation history will be automatically forwarded so our team immediately knows what you asked previously! 😊\n\n- 💬 **Get Direct Official Quotation & Project Discounts**:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\n- 🏠 **Explore Full Product Range & Specifications**:\n👉 [Explore Kencana Products](/produk)\n\n- 📖 **Browse Complete Specifications in Catalog**:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Contact Halo KENCANA WA 💬', 'Explore Products 🏠', 'View Product Catalog 📖']
      }
    }
    return {
      reply: `Untuk harga resmi baja ringan KENCANA${contextNote}, bervariasi tergantung varian profil, ketebalan berstandar SNI (BMT/TCT), volume pemesanan proyek, dan wilayah pengiriman ya Kak! 😊\n\nKENCANA memberikan jaminan pasti ketebalan asli ber-SNI tanpa manipulasi (*"Kualitas Pasti, Tidak Tipu-Tipu"*).\n\nKarena harga resmi dan diskon proyek ditangani langsung oleh **Tim Halo KENCANA**, Kakak bisa langsung klik tombol WhatsApp di bawah atau di header chatbot. Riwayat tanya-jawab Kakak di chatbot ini akan otomatis terlampir ke WhatsApp sehingga tim Halo KENCANA kami langsung paham kebutuhan dan produk yang Kakak tanyakan sebelumnya!\n\n- 💬 **Dapatkan Penawaran Harga Resmi dari Halo KENCANA**:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\n- 🏠 **Lihat Informasi & Varian Lengkap di Halaman Produk**:\n👉 [Lihat Produk Kencana](/produk)\n\n- 📖 **Lihat Rincian Varian & Ukuran di Katalog**:\n👉 [Buka Katalog Resmi Kencana](/katalog)\n\nAda lagi spesifikasi atau kebutuhan material lain yang bisa MiCan bantu Kak? 😊`,
      suggestions: ['Hubungi Halo KENCANA WA 💬', 'Lihat Halaman Produk 🏠', 'Lihat Katalog Produk 📖']
    }
  }

  // 14. Hitung Kebutuhan Atap / Estimasi / Ukuran Bangunan (6x10, 8x12, dll.) / Slang: "itungin dong", "hitungin"
  if (
    /\b(hitung\w*|itung\w*|kalkulat\w*|estimasi\w*|simulasi\w*|calculate|calculator)\b/i.test(lower) ||
    /\b(\d+\s*(?:m|meter)?\s*[xX*]\s*\d+)\b/.test(lower) ||
    lower.includes('butuh berapa') || lower.includes('berapa batang') || lower.includes('berapa lembar')
  ) {
    const sizeMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:m|meter)?\s*[xX*]\s*(\d+(?:[.,]\d+)?)/) ||
      lower.match(/luas\s*(?:atap|bangunan)?\s*(\d+(?:[.,]\d+)?)\s*(?:m2|meter|m persegi)?/) ||
      lower.match(/tipe\s*(\d+)/)

    let sizeDesc = ''
    if (sizeMatch) {
      if (sizeMatch[2]) {
        const p = sizeMatch[1].replace(',', '.')
        const l = sizeMatch[2].replace(',', '.')
        const luas = Math.round(parseFloat(p) * parseFloat(l))
        sizeDesc = `ukuran **${p}x${l} meter** (perkiraan luas dasar **~${luas} m²**)`
      } else {
        sizeDesc = `spesifikasi/luas **${sizeMatch[1]}**`
      }
    }

    if (isEnglish) {
      return {
        reply: `Mantap Kak! For ${sizeDesc ? 'a building with ' + sizeDesc : 'accurate material estimation'}, to ensure the calculation is 100% precise, structurally safe, and zero-waste according to your specific roof pitch angle and shape (Gable, Hip, or Flat Slope), please calculate directly using the **KENCANA Lightweight Steel Calculator**! 🧮✨\n\n👉 **[Open Lightweight Steel Calculator](/kalkulator-kencana)**\n\nOn the Kencana Calculator page, you can:\n- 📐 Select your roof design (Gable, Hip, or Lean-to/Flat Slope) and adjust the slope angle (°)\n- 🏗️ Get instant automated itemization for **Kanal C (C75 Kencana Truss)**, **Asymmetrical Battens (Reng)**, SDS screws, and roof coverings (Spandek / Stone-Coated Metal Tiles)\n- 📄 **Download a comprehensive estimation report in PDF format** for your contractor or project budget!\n\nIf you have architectural blueprints or require an engineered structural review, our technical team is ready to assist via WhatsApp:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Open Calculator 🧮', 'Contact Halo KENCANA WhatsApp 💬', 'View Product Catalog 📖']
      }
    }
    return {
      reply: `Mantap Kak! Untuk bangunan dengan ${sizeDesc ? sizeDesc : 'ukuran tersebut'}, agar estimasi kebutuhan materialnya benar-benar presisi, aman secara struktur SNI, dan tidak ada bahan terbuang (*zero-waste*), perhitungannya silakan langsung dilakukan di **Kalkulator Kencana** yaa! 🧮✨\n\n👉 **[Buka Halaman Kalkulator Kencana](/kalkulator-kencana)**\n\nDi halaman Kalkulator Kencana, Kakak bisa:\n- 📐 Memilih model atap (Pelana, Limasan, atau Miring Landai) serta mengatur sudut kemiringannya (°)\n- 🏗️ Mengetahui jumlah batang **Kanal C (C75 Kencana Truss)**, **Reng Asimetris**, baut sekrup SDS, hingga lembaran penutup atap (Spandek / Genteng Metal) secara otomatis dan presisi\n- 📄 **Download langsung laporan estimasi kebutuhan material dalam format PDF** untuk acuan mandor atau RAB proyek!\n\nJika Kakak memiliki denah gambar arsitektur khusus atau membutuhkan asistensi perhitungan struktur dari tim teknis Kencana, silakan konsultasi langsung via WhatsApp yaa:\n👉 [Hubungi Tim Teknis Halo KENCANA](https://wa.me/6281131158000)`,
      suggestions: ['Buka Kalkulator Kencana 🧮', 'Konsultasi Tim Teknis WA 💬', 'Lihat Katalog Produk 📖']
    }
  }

  // 12. Kanal C / Kencana Truss
  if (/\b(kanal c|c75|c100|kencana truss|c-channel|truss|kuda-kuda|kasau|rafter)\b/i.test(lower) && !/\b(reng|batten)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**Kanal C / KENCANA Truss (C75 & C100)** is the primary structural beam for roof framing, Kak:\n\n- **Base Material**: High Tensile G550 steel (Yield strength 5500 kg/cm²), Galvalume/Zincalume coating conforming to SNI 8399:2017 & SNI 4096.\n- **Profile Shape**: Upright "C" shape with double chevron stiffeners on web back and 90° inward lips.\n- **Variants**: C75.60, C75.65, C75.70, C75.75, C75.80, C75.100 (75mm web height, 35mm flange, 0.60-1.00mm TCT) and C100 for wider structural spans.\n- **Standard Length**: 6.00 meters per piece.\n\nFull details available at:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Roof Batten Specs 📖', 'Calculate Roof Materials 🧮', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `**Kanal C / KENCANA Truss (C75 & C100)** adalah balok struktur utama untuk rangka kuda-kuda dan kasau atap, Kak:\n\n- **Bahan Dasar**: Baja High Tensile G550 (Kuat Tarik 5500 kg/cm²), Lapisan Galvalume/Zincalume SNI 8399:2017 & SNI 4096.\n- **Bentuk Profil**: Balok huruf "C" tegak dengan rusuk pengaku ganda (chevron stiffener) dan kedua bibir menekuk ke dalam 90°.\n- **Varian**: C75.60 s/d C75.100 (Tinggi 75mm, Sayap 35mm, Tebal 0.60 - 1.00mm) dan C100 untuk bentang lebar.\n- **Panjang Standar**: 6.00 meter per batang.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Spesifikasi Reng 📖', 'Buka Kalkulator Baja Ringan 🧮', 'Hubungi Halo KENCANA WhatsApp 💬']
    }
  }

  // 13. Reng Kencana / Roof Batten
  if (/\b(reng|batten|roof batten|u30|u32)\b/i.test(lower) && !/\b(kanal|c75|hollow)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Reng (Asymmetrical & Symmetrical Roof Batten)** is designed for roof tile mounting, Kak:\n\n- **Base Material**: High Tensile G550 steel with rust-resistant Zinc-Aluminium coating.\n- **Profile Shape**: Top-hat trapezoidal profile with two outward flanges for screwing to rafters, equipped with embossed stiffening ribs.\n- **Innovation**: Exclusive asymmetrical slope locking roof tiles firmly to prevent slippage.\n- **Variants**: U30 / Kencana 30.45 (Height 30mm, thickness 0.40-0.45mm) & U32 / Kencana 32.45 (Height 32mm, thickness 0.45mm).\n- **Standard Length**: 6.00 meters per piece.\n\nFull details:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Difference with C-Channel 🤔', 'View Product Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `**Reng KENCANA (Reng Asimetris & Simetris / Roof Batten)** dirancang khusus sebagai dudukan dan kaitan penutup atap, Kak:\n\n- **Bahan Dasar**: Baja High Tensile G550 dengan lapisan Zinc-Aluminium tahan karat.\n- **Bentuk Profil**: Penampang topi trapesium ceper dengan dua sayap menjulur ke luar (outward flanges) tempat sekrup ke kasau.\n- **Inovasi**: Reng Asimetris Kencana memiliki sudut kemiringan sayap khusus yang mengunci genteng lebih kuat agar tidak melorot saat diinjak tukang.\n- **Varian**: U30 / Kencana 30.45 (Tinggi 30mm) dan U32 / Kencana 32.45 (Tinggi 32mm, tebal 0.45mm).\n- **Panjang Standar**: 6.00 meter per batang.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Perbedaan dengan Kanal C 🤔', 'Lihat Katalog Produk 📖', 'Hubungi Halo KENCANA WhatsApp 💬']
    }
  }

  // 14. Bentuk / Model Atap (Limasan, Perisai, Pelana, Jurai Lembah)
  const isDiscussingRoofShape = (
    /\b(limasan|limas|perisai|pelana|jurai lembah|jurai dalam|model atap|bentuk atap)\b/i.test(cleanLower)
  )

  if (isDiscussingRoofShape) {
    if (isEnglish) {
      return {
        reply: `Excellent choice, Kak! Regarding **Hip (Limasan / Perisai) & Gable (Pelana) roof designs**, here are the key engineering considerations from KENCANA: 🏠✨\n\n1. 📐 **Hip Roof (Atap Limasan / Perisai)**:\n   - **Aerodynamics**: Slopes in 4 directions, offering exceptional wind deflection against storms from any quarter. Gives homes an elegant, grand appearance.\n   - **Crucial Component**: Valley intersections (Jurai Dalam) require **Kencana Valley Gutters (Talang Jurai Galvalume)** with adequate slope and neutral silicone sealant to channel massive storm runoff safely.\n   - **Recommended Covering**: **Kencana Stone-Coated Metal Tiles (Rocky / Tora-Tora)** on **Asymmetrical Battens (Reng)** provide an elegant, quiet, and cool residential roof.\n\n2. 🏠 **Gable Roof (Atap Pelana)**:\n   - **Simplicity & Economy**: 2 simple sloping planes—requires fewer hip cuts, zero valley gutters, very fast installation, and minimal leak risk.\n\nBoth roof designs can be simulated right away on the **Kencana Lightweight Steel Calculator** to calculate exact pieces of Kanal C75, Reng, screws, and roof sheets:\n👉 **[Open Lightweight Steel Calculator](/kalkulator-kencana)**\n\n- 💬 [Consult Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Open Calculator 🧮', 'Valley Gutter Specs 📖', 'Contact Halo KENCANA WA 💬']
      }
    }
    return {
      reply: `Pilihan yang sangat menarik, Kak! Terkait **model atap Limasan (Perisai) dan Pelana**, ini pertimbangan teknis serta solusi terbaik dari KENCANA: 🏠✨\n\n1. 📐 **Atap Limasan / Perisai (dengan Jurai Lembah & Bubungan)**:\n   - **Keunggulan Aerodinamis**: Memiliki 4 bidang miring yang sangat aerodinamis menahan terpaan angin badai dari segala arah mata angin. Tampilan rumah terlihat lebih megah dan berkelas.\n   - **Titik Krusial (Wajib Diperhatikan)**: Pertemuan lembah atap (**Jurai Dalam**) wajib menggunakan **Talang Jurai Galvalume Kencana** dengan kemiringan yang tepat agar debit air hujan deras mengalir lancar tanpa risiko meluap ke plafon.\n   - **Penutup Atap Paling Pas**: **Genteng Metal Pasir Kencana (Tipe Rocky / Tora-Tora)** yang dipasang di atas **Reng Asimetris Kencana** agar modul genteng mengunci presisi, adem, dan tidak berisik saat hujan lebat.\n\n2. 🏠 **Atap Pelana**:\n   - **Efisiensi Struktur**: Memiliki 2 bidang miring sederhana. Bebas dari talang jurai dalam, pemasangan jauh lebih cepat, dan biaya lebih ekonomis.\n\nKedua model ini bisa langsung Kakak simulasikan kebutuhan batangnya di **Kalkulator Kencana** lho! Cukup pilih model atap Limasan atau Pelana:\n👉 **[Buka Halaman Kalkulator Kencana](/kalkulator-kencana)**\n\n- 💬 [Konsultasi Gambar Struktur via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Buka Kalkulator Kencana 🧮', 'Lihat Spesifikasi Talang Jurai 📖', 'Konsultasi Tim Teknis WA 💬']
    }
  }

  // 15. Atap Spandek / KR-3 / KR-5 / Ecospan / Ecoclip / Penutup Atap
  if ((/\b(spandek|kr-3|kr-5|kr-9|kr-10|kr-12|ecospan|ecotrim|ecoclip|ecosnap|corrugated)\b/i.test(lower) || (/\b(penutup atap|atap gelombang)\b/i.test(lower) && !/\b(genteng|talang|jurai|limasan|pelana)\b/i.test(lower))) && !/\b(genteng)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Corrugated Roofing & Walling Sheets** provide premium weather-tight protection, Kak:\n\n- **KR-3**: 3 large trapezoidal ribs, effective width 765 mm, rib height 25 mm.\n- **KR-5**: 5 precision trapezoidal ribs with anti-capillary overflow groove, effective width 760 mm, rib height 30 mm.\n- **Ecospan**: Wide 1000 mm effective width, rapid installation for large commercial roofs.\n- **Ecotrim**: Extra-wide 1060 mm effective width, saving sheet overlaps and fasteners.\n- **Ecoclip / Ecosnap**: Concealed clip-fixing roof without screw penetrations (100% leak-proof).\n- **Finishing**: Natural Silver Zincalume and Colorbond colors.\n\nFull specifications:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Concealed Ecoclip Specs 📖', 'Stone Coated Tile 🧱', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `**Penutup Atap Gelombang & Spandek KENCANA** menghadirkan kekuatan dan estetika modern, Kak:\n\n- **KR-3**: 3 Gelombang trapesium besar modern, lebar efektif 765 mm, tinggi 25 mm.\n- **KR-5**: 5 Gelombang presisi dengan talang anti-kapiler pencegah tampias, lebar efektif 760 mm, tinggi 30 mm.\n- **Ecospan**: Lebar efektif 1000 mm (1 meter), sangat efisien untuk bentang luas.\n- **Ecotrim**: Lebar efektif 1060 mm, hemat lembaran dan sekrup.\n- **Ecoclip / Ecosnap**: Sistem atap jepit tersembunyi TANPA baut tembus (100% bebas bocor).\n- **Warna**: Natural Zincalume dan Colorbond (Merah Carita, Biru Bromo, Hijau Borneo, dll).\n\nLihat spesifikasi lengkap:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Atap Tanpa Baut Ecoclip 🔒', 'Genteng Metal Pasir 🧱', 'Hubungi Halo KENCANA WhatsApp 💬']
    }
  }

  // 15. Genteng Metal Pasir
  if (/\b(genteng|genteng metal|tora|rocky|metal tile|stone coated)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Metal Roof Tiles (Stone-Coated & Colorbond)**, Kak:\n\n- **Stone-Coated Metal Tile (Rocky, Tora-Tora, Classic 2x4)**: High-grade Galvalume steel coated with natural volcanic stone chips and anti-moss acrylic resin.\n- **Weight**: Ultra-lightweight (~1/6 of concrete or clay tiles), reducing roof load significantly.\n- **Benefits**: Excellent rain noise reduction, solar heat reduction, and leak-proof interlocking system.\n- **Color Choices**: Merah Merapi, Hitam Karang, Coklat Toraja, Hijau Lumut, Biru Pasifik.\n\nView colors in our catalog:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog 📖', 'Find Nearest Branches 📍', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `**Genteng Metal KENCANA (Pasir & Color)**, solusi atap rumah idaman Kakak:\n\n- **Genteng Metal Pasir (Rocky, Tora-Tora, Klasik 2x4)**: Plat baja Galvalume dilapisi batuan alam vulkanik dan resin akrilik anti-lumut.\n- **Bobot**: Sangat ringan (~1/6 dari genteng beton/tanah liat), meringankan beban struktur atap secara signifikan.\n- **Keunggulan**: Meredam suara gemuruh hujan, meredam panas matahari, dan sistem interlocking anti-tampias.\n- **Pilihan Warna**: Merah Merapi, Hitam Karang, Coklat Toraja, Hijau Lumut, Biru Pasifik.\n\nLihat katalog warna:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk 📖', 'Cek Cabang Terdekat 📍', 'Hubungi Halo KENCANA WhatsApp 💬']
    }
  }

  // 16. Floordeck / Bondek
  if (/\b(floordeck|bondek|ecodeck|cor lantai|plat cor|composite deck|decking)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Floordeck / Bondek (Ecodeck 1000 & KF 620)**, Kak:\n\n- **Material**: Structural High Tensile Steel with Galvanized coating Z220/Z275 (SNI 07-2053-2006).\n- **Profile**: 50 mm high trapezoidal ribs with concrete-gripping embossments for high composite bond.\n- **Effective Width**: Ecodeck 1000 (1000 mm / 1.0 meter) & KF 620 (620 mm).\n- **Thickness**: 0.65 mm, 0.70 mm, 0.75 mm, and 1.00 mm (TCT).\n- **Advantages**: Replaces traditional plywood formwork and bottom rebar, saving concrete volume up to 15% and accelerating multi-story floor casting up to 50%.\n\nFull details:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog 📖', 'Calculate Materials 🧮', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `**Floordeck / Bondek Plat Cor KENCANA (Ecodeck 1000 & KF 620)** untuk proyek cor lantai 2 Kakak:\n\n- **Material**: Baja Galvanis High Tensile Z220/Z275 (SNI 07-2053-2006).\n- **Bentuk Profil**: Gelombang trapesium tinggi 50 mm dilengkapi tonjolan embossment cakar pengikat cor beton.\n- **Lebar Efektif**: Ecodeck 1000 (1000 mm / 1.0 m) & KF 620 (620 mm).\n- **Ketebalan**: 0.65 mm, 0.70 mm, 0.75 mm, hingga 1.00 mm.\n- **Keunggulan**: Menggantikan bekisting triplek dan besi tulangan bawah, menghemat volume cor hingga 15% dan mempercepat pengecoran lantai bertingkat hingga 50%.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk 📖', 'Hitung Kebutuhan 🧮', 'Hubungi Halo KENCANA WhatsApp 💬']
    }
  }

  // 17. Hollow Plafon & Partisi
  if (/\b(hollow|plafon|gypsum|partisi|furing|wall angle|ceiling)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Hollow Frame & Ceiling Accessories**, Kak:\n\n- **Hollow Kencana (Maxi / Galvalum)**: Square pipe in 20x40 mm & 40x40 mm with embossed authentic Kencana logo along the piece.\n- **Length**: Standard 4.00 meters per piece.\n- **Features**: Straight and rigid without warping, fire-resistant, corrosion-resistant, and high screw-gripping thread.\n- **Applications**: Framing for gypsum ceiling, PVC ceiling, GRC board, and dry-wall partition frames.\n\nDetails:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog 📖', 'Find Branches 📍', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `**Hollow Plafon & Partisi KENCANA** untuk interior rumah yang rapi & awet, Kak:\n\n- **Hollow Kencana (Maxi / Galvalum)**: Pipa kotak persegi ukuran 20x40 mm & 40x40 mm dengan embos logo Kencana Original.\n- **Panjang Standar**: 4.00 meter per batang.\n- **Keunggulan**: Lurus presisi tanpa gelombang/lendutan, tahan api, tahan karat, dan drat sekrup mengunci kuat.\n- **Aplikasi**: Rangka plafon gypsum, PVC, GRC board, serta rangka partisi dinding.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk 📖', 'Cek Cabang Terdekat 📍', 'Hubungi Halo KENCANA WhatsApp 💬']
    }
  }

  // 18. Distributor / Cabang / Toko / Lokasi / Kota (Surabaya, Jakarta, dll)
  if (
    /\b(distributor|cabang|toko|depo|agen|lokasi|alamat|branch|branches|store|dealer|where to buy|nearest|surabaya|jakarta|bandung|semarang|makassar|medan|malang|sidoarjo|bali|denpasar|jogja|yogyakarta|solo|palembang|balikpapan|banjarmasin)\b/i.test(lower) ||
    lower.includes('ada di') || lower.includes('alamatnya') || lower.includes('tokonya di mana') || lower.includes('beli dimana')
  ) {
    if (isEnglish) {
      return {
        reply: `**KENCANA** operates an extensive nationwide manufacturing and distribution network across Indonesia with plants in Mojokerto, Bogor, Makassar, Semarang, and Bandung, along with authorized dealers nationwide, Kak!\n\n- Find your nearest official branch or authorized dealer:\n👉 [Find Kencana Branches & Distributors](/distributor-kencana)\n\n- Or contact our sales desk for immediate local delivery:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Find Branches 📍', 'Open Official Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `**KENCANA** memiliki jaringan pabrik dan cabang resmi di berbagai kota besar Indonesia (Mojokerto, Bogor, Makassar, Semarang, Bandung, Surabaya, dan puluhan distributor resmi lainnya), Kak! 📍\n\n- Temukan lokasi cabang dan distributor resmi terdekat di kota Kakak:\n👉 [Cek Lokasi Cabang & Distributor Kencana](/distributor-kencana)\n\n- Kakak juga bisa langsung chat sales desk untuk pengiriman ke proyek Kakak:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Cek Lokasi Cabang 📍', 'Buka Katalog Resmi 📖', 'Hubungi Halo KENCANA WhatsApp 💬']
    }
  }

  // 19. Kontak / Sales / WhatsApp / Halo KENCANA
  const isExplicitContactRequest = (
    /\b(wa|whatsapp|kontak|contact|hubungi|sales|marketing|telepon|telp|call center|cs|callcenter)\b/i.test(lower) ||
    /\bnomor\s+(?:telepon|telp|wa|whatsapp|kontak|hp|call center|cs|kantor)\b/i.test(lower) ||
    /\bno\s+telp\b/i.test(lower)
  ) && !/\b(nomor|opsi|pilihan)\s*[1-5]\b/i.test(lower) && !/\b(yang|pilih|ambil)\s+nomor\b/i.test(lower)

  if (isExplicitContactRequest) {
    if (isEnglish) {
      return {
        reply: `You can directly reach out to **Halo KENCANA & Sales Team**, Kak:\n\n💬 **WhatsApp**: [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000) (+62 811-3115-8000)\n📞 **Phone**: +62-31-9921-0000\n📍 **Head Office**: JL. Bubutan 127-135, Surabaya, Jawa Timur\n\nOur team is ready to assist you with material orders, technical drawings, and price quotations. 😊`,
        suggestions: ['Contact Halo KENCANA WhatsApp 💬', 'Find Nearest Branches 📍', 'View Product Catalog 📖']
      }
    }
    return {
      reply: `Ini dia kontak resmi tim **Halo KENCANA & Sales** ya Kak: 😊\n\n💬 **WhatsApp**: [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000) (0811-3115-8000)\n📞 **Telepon**: +62-31-9921-0000\n📍 **Kantor Pusat**: JL. Bubutan 127-135, Surabaya, Jawa Timur\n\nTim ahli kami siap melayani pesanan material, konsultasi gambar struktur, hingga pengiriman proyek Kakak!`,
      suggestions: ['Hubungi Halo KENCANA WhatsApp 💬', 'Cek Lokasi Cabang 📍', 'Lihat Katalog Produk 📖']
    }
  }

  // 20. Keunggulan / Kenapa Kencana / Kualitas SNI
  if (/\b(keunggulan|kelebihan|bagus|kenapa|mengapa|sni|sertifikat|kualitas|g550|mutu|jaminan)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA** lightweight steel is manufactured by **PT Kepuh Kencana Arum (KKA)** since **1991** with key advantages, Kak:\n\n1. 🌟 **Guaranteed Quality & SNI Certified** — Precise thickness conforming to SNI 8399:2017 & SNI 4096 without thickness manipulation (*"Kualitas Pasti, Tidak Tipu-Tipu"*).\n2. 🛡️ **Optimal Corrosion Resistance** — Coated with high-grade Zincalume/Galvalume alloys.\n3. 💪 **High Tensile Strength (G550)** — Exceptional structural rigidity, termite-proof, and fire-resistant.\n4. 🌱 **Eco-Friendly & Sustainable** — 100% recyclable steel materials.\n\nCheck full technical specifications:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog 📖', 'Find Nearest Branches 📍', 'Contact Halo KENCANA WhatsApp 💬']
      }
    }
    return {
      reply: `Baja ringan **KENCANA** diproduksi oleh **PT Kepuh Kencana Arum (KKA)** sejak **1991** dengan keunggulan utama, Kak:\n\n1. 🌟 **Kualitas Pasti & Berstandar SNI** — Jaminan ketebalan presisi berstandar SNI 8399:2017 & SNI 4096 tanpa manipulasi ketebalan (*"Kualitas Pasti, Tidak Tipu-Tipu"*).\n2. 🛡️ **Tahan Karat Optimal** — Menggunakan lapisan Zinc-Aluminium/Galvalume berkualitas tinggi.\n3. 💪 **Kekuatan Tinggi (High Tensile G550)** — Struktur kokoh, anti-rayap seumur hidup, dan tahan api.\n4. 🌱 **Ramah Lingkungan** — Material baja dapat didaur ulang 100%.\n\nLihat spesifikasi lengkap:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Tampilkan Katalog 📖', 'Cek Cabang Terdekat 📍', 'Hubungi Halo KENCANA WhatsApp 💬']
    }
  }

  // ─────────────────────────────────────────────
  // 21. DYNAMIC CONVERSATIONAL CONSULTANT (Diskusi Bebas & Konsultasi Santai/Formal)
  // Menanggapi pertanyaan diskusi apapun secara luwes, cerdas, dan tidak mereset percakapan
  // ─────────────────────────────────────────────
  const isFormalTone = /\b(mohon|rekomendasi|spesifikasi|anggaran|kelayakan|struktural|efisiensi|konstruksi|regulasi|sertifikasi|ketentuan|standar|prosedur|analisis|evaluasi|pengujian|laboratorium)\b/i.test(lower)

  if (isEnglish) {
    let focusNote = 'building construction and lightweight steel roofing systems'
    if (/roof|tile|leak|slope|water/i.test(lower)) focusNote = 'roof covering, pitch slopes, and leak-proof installation'
    else if (/truss|beam|rafter|frame|structure/i.test(lower)) focusNote = 'structural framing, High Tensile G550 trusses, and battens'
    else if (/cost|price|budget|estimate|cheap|affordable/i.test(lower)) focusNote = 'budget optimization and material cost efficiency'
    else if (/ceiling|partition|wall/i.test(lower)) focusNote = 'interior ceiling frames and gypsum partitions'

    const projectLabel = buildingType ? `your **${buildingType}** project` : 'your building plan (e.g. school, shophouse, residential home, canopy, or warehouse)'

    return {
      reply: `Great question, Kak! Regarding **${focusNote}**, **KENCANA Indonesia** adheres strictly to certified SNI engineering standards (*"Kualitas Pasti, Tidak Tipu-Tipu"*). 👍\n\nKey engineering perspectives for your consideration:\n- 🏗️ **Structural Safety**: For lifelong durability and earthquake safety, ensure your main trusses use certified High Tensile G550 Kanal C (C75) with Kencana's patented Asymmetrical Battens.\n- 🏠 **Comfort & Quiet**: For quiet rooms, stone-coated volcanic tiles drastically eliminate rain noise and reflect solar heat.\n- 🔒 **Zero Leakage**: For modern low-pitch designs, boltless concealed clip systems (Ecoclip) provide 100% leak protection without surface screw penetrations.\n\nCould you share a bit more about ${projectLabel} or what you prioritize most (rain soundproofing, zero-leakage, or budget efficiency)? MiCan would love to help you find the best solution! 😊\n\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 🧮 [Open Lightweight Steel Calculator](/kalkulator-kencana)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Calculate Roof Materials 🧮', 'View Product Catalog 📖', 'Contact Halo KENCANA WhatsApp 💬']
    }
  }

  let openingLine = ''
  let closingQuestion = ''

  if (isFormalTone) {
    openingLine = `Terima kasih atas pertanyaan dan diskusinya, Bapak/Ibu atau Kak! Terkait pertimbangan teknis ${buildingType ? 'proyek **' + buildingType + '**' : 'konstruksi'} tersebut, **KENCANA Indonesia** (pelopor baja ringan SNI sejak 1991) selalu mengedepankan prinsip rekayasa struktur yang presisi, aman, dan berstandar SNI 8399:2017 & SNI 4096 (*"Kualitas Pasti, Tidak Tipu-Tipu"*).`
    closingQuestion = buildingType
      ? `Bisa diinformasikan perkiraan bentang atau parameter atap untuk ${buildingType} ini agar MiCan dapat memberikan pertimbangan teknis yang paling presisi? 😊`
      : `Bisa diinformasikan lebih lanjut mengenai parameter proyek (misal tipe bangunan, bentang atap, atau lokasi kota proyek) agar MiCan dapat memberikan pertimbangan teknis serta simulasi kebutuhan material yang paling presisi? 😊`
  } else {
    openingLine = buildingType
      ? `Pertanyaan yang sangat bagus nih, Kak! Terkait rencana proyek **${buildingType}** Kakak, prinsip utama dari MiCan dan **KENCANA Indonesia** adalah memastikan bangunan Kakak kokoh, adem, aman gempa, dan awet seumur hidup tanpa boncos biaya renovasi berulang (*"Kualitas Pasti, Tidak Tipu-Tipu"*). 😊👍`
      : `Pertanyaan yang sangat bagus nih, Kak! Soal itu, prinsip utama dari MiCan dan **KENCANA Indonesia** adalah memastikan bangunan Kakak kokoh, adem, aman gempa, dan awet seumur hidup tanpa boncos biaya renovasi berulang (*"Kualitas Pasti, Tidak Tipu-Tipu"*). 😊👍`

    closingQuestion = buildingType
      ? `Untuk proyek ${buildingType} ini, apa hal yang paling Kakak prioritaskan (misal atap yang adem & hening saat hujan, 100% bebas bocor, atau efisiensi anggaran)? MiCan siap bantu bedah solusinya! 😊`
      : `Kira-kira bangunan Kakak rencananya untuk apa nih (misal sekolah, ruko, rumah tinggal, kanopi, atau perumahan)? Dan apa hal yang paling Kakak prioritaskan (atap yang adem, bebas bocor 100%, atau efisiensi budget)? MiCan siap bantu bedah solusinya! 😊`
  }

  let technicalInsight = ''
  if (/talang|jurai|drainase|lelehan|kapiler/i.test(lower)) {
    technicalInsight = `\n\n💡 **Insight Sistem Drainase & Talang**: Pastikan talang jurai menggunakan **Talang Galvalume Kencana** ber-SNI dengan kemiringan minimal 1-2% dan overlap dilapisi sealant silikon netral agar aliran air hujan badai langsung mengalir lancar tanpa risiko meluap ke plafon.`
  } else if (/bocor|rembes|tampias|kemiringan|sudut|landai/i.test(lower)) {
    technicalInsight = `\n\n💡 **Insight Teknis Atap Anti-Bocor**: Untuk sudut kemiringan landai (< 15°), hindari genteng biasa dan gunakan **Atap Tanpa Baut Ecoclip Kencana** (sistem jepit tersembunyi tanpa lubang sekrup tembus) atau **Spandek KR-5** yang memiliki talang anti-kapiler.`
  } else if (/panas|adem|suara|berisik|hujan|bising/i.test(lower)) {
    technicalInsight = `\n\n💡 **Insight Kenyamanan Ruangan**: Untuk hunian yang sejuk dan hening saat hujan lebat, solusi terbaik adalah menggunakan **Genteng Metal Pasir Kencana** (lapis batuan vulkanik peredam suara) atau memadukan penutup atap dengan **Insulasi Air Clad Kencana**.`
  } else if (/biaya|budget|harga|dana|hemat|murah|subsidi/i.test(lower)) {
    technicalInsight = `\n\n💡 **Insight Efisiensi Anggaran**: Agar budget hemat tanpa mengurangi kekuatan struktur, gunakan lembaran berlebar efektif ekstra seperti **Ecospan 1000** atau **KR-5**, serta optimalkan kebutuhan batang Kanal C & Reng via kalkulator agar *zero waste* (tidak ada sisa material terbuang).`
  } else if (/rangka|kuda-kuda|kayu|baja|roboh|gempa|struktur/i.test(lower)) {
    technicalInsight = `\n\n💡 **Insight Keamanan Struktur**: Pastikan rangka atap menggunakan baja mutu tinggi **High Tensile G550** ber-SNI asli (**Kanal C75 Kencana Truss**) dan **Reng Asimetris**, serta diikat dengan baut SDS Ruspert coating agar tahan karat puluhan tahun dan tidak berisiko rapuh dimakan rayap.`
  } else {
    technicalInsight = `\n\nSebagai gambaran praktis, Kencana memiliki solusi konstruksi terpadu ber-SNI: mulai dari rangka atap anti-rayap (Kanal C & Reng Asimetris), penutup atap adem (Genteng Metal Pasir & Ecoclip), plat cor lantai 2 (Ecodeck Bondek), hingga rangka hollow plafon presisi.`
  }

  return {
    reply: `${openingLine}${technicalInsight}\n\n${closingQuestion}\n\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 🧮 [Buka Kalkulator Baja Ringan](/kalkulator-kencana)\n- 💬 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
    suggestions: ['Rekomendasi Atap Adem 🏠', 'Hitung Kebutuhan Material 🧮', 'Hubungi Tim Teknis WA 💬']
  }
}

// ─────────────────────────────────────────────
// RAG: Qdrant — Semantic Search (Timeout 2s, skip pertanyaan umum)
// ─────────────────────────────────────────────

// Pola pertanyaan umum singkat yang tidak perlu RAG — langsung pakai Smart Knowledge Engine
const SKIP_RAG_PATTERNS = /^(halo|hai|hello|hi|hey|hei|pagi|siang|sore|malam|tes|test|p|woi|permisi|bro|sis|gan|min|mican|terima kasih|makasih|thanks|thank you|thx|tq|ok|oke|baik|siap|mantap|sip)[.!?\s]*$/i

async function fetchQdrantKnowledge(query: string, config: any): Promise<string> {
  const qdrantUrl = (config.qdrantUrl || '').replace(/\/$/, '')
  if (!qdrantUrl) return ''

  // Skip RAG untuk sapaan murni atau pertanyaan yang terlalu pendek (< 15 karakter)
  if (SKIP_RAG_PATTERNS.test(query.trim()) || query.trim().length < 15) return ''

  const collection = config.qdrantCollection || 'Chatbot-Mican-Kencana'
  const apiKey = config.qdrantApiKey || ''

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (apiKey) headers['api-key'] = apiKey

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 2000) // dipercepat: 2s

    const response = await fetch(`${qdrantUrl}/collections/${collection}/points/scroll`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        limit: 8,
        with_payload: true,
        with_vector: false
      }),
      signal: controller.signal
    }).finally(() => clearTimeout(timeoutId))

    if (!response.ok) return ''

    const data = await response.json()
    const points = data.result?.points || []
    const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 3)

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
    const topPoints = scored.filter((s: any) => s.score > 1).slice(0, 1).map((s: any) => s.p)

    if (topPoints.length === 0) return ''

    const payload = topPoints[0].payload || {}
    let text = payload.original_content || payload.content || payload.text || payload.post_content || payload.title || ''
    if (typeof text === 'string' && text.length > 200) {
      text = text.slice(0, 200) + '...'
    }
    return `[${payload.title || 'Kencana'}]: ${text}`
  } catch (err: any) {
    return ''
  }
}

// ─────────────────────────────────────────────
// STRIP LATEX: Bersihkan notasi LaTeX mentah dari jawaban AI
// Dipanggil sebelum response dikirim ke frontend
// ─────────────────────────────────────────────
function stripLatex(text: string): string {
  return text
    // Display math blocks → hapus sepenuhnya (terlalu rumit untuk dikonversi)
    .replace(/\\\[[\s\S]*?\\\]/g, '')
    .replace(/\$\$[\s\S]*?\$\$/g, '')
    // Inline math \(...\) → ambil isinya
    .replace(/\\\(([\s\S]*?)\\\)/g, '$1')
    // $...$ inline math → ambil isinya (hindari match harga seperti $100)
    .replace(/\$([^$\n]{1,80})\$/g, '$1')
    // LaTeX commands umum → konversi ke teks biasa
    .replace(/\\approx\s*/g, '≈ ')
    .replace(/\\leq\s*/g, '≤ ')
    .replace(/\\geq\s*/g, '≥ ')
    .replace(/\\neq\s*/g, '≠ ')
    .replace(/\\times\s*/g, '× ')
    .replace(/\\cdot\s*/g, '× ')
    .replace(/\\div\s*/g, '÷ ')
    .replace(/\\pm\s*/g, '± ')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\left[\(\[]/g, '(')
    .replace(/\\right[\)\]]/g, ')')
    // Backslash newline LaTeX → baris baru biasa
    .replace(/\\\\/g, '\n')
    // Sisa \command yang tidak dikenali → hapus backslash-nya
    .replace(/\\([a-zA-Z]+)\s*/g, '$1 ')
    // Bersihkan spasi berlebih
    .replace(/  +/g, ' ')
    .trim()
}

// ─────────────────────────────────────────────
// CLEAN BOT REPLY FORMATTING:
// 1. Hilangkan simbol markdown heading ### / ## / # pada point jawaban dan sub-judul
// 2. Bersihkan kalimat halusinasi yang mengaitkan kalkulator dengan estimasi harga
// ─────────────────────────────────────────────
function stripEmojis(text: string): string {
  if (!text) return ''
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}\u{1F100}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2300}-\u{23FF}\u{2B50}\u{2B55}\u{200D}\u{FE0F}]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
}

function cleanBotReplyFormatting(text: string, isOngoing: boolean = false): string {
  if (!text) return ''
  let cleaned = stripLatex(text)

  // 1. Bersihkan sapaan berulang di awal pesan ("Halo Kak!", "Hai Kak!", "Hello Kak!", dll.) jika percakapan lanjutan atau pertanyaan langsung
  if (isOngoing) {
    cleaned = cleaned.replace(/^(?:halo|hai|hello|hey|hi)\s*(?:kak(?:ak)?|sobat\s*kencana|min|gan|bos)?[!.,\s]*/i, '')
    cleaned = cleaned.replace(/^[\s\r\n]+/, '')
    if (cleaned.length > 0) {
      cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
    }
  }

  // 2. Hilangkan ###, ##, # pada point jawaban (misal "### 1. Title" -> "1. Title")
  cleaned = cleaned.replace(/^#{1,6}\s*(\d+[\.\)]\s*.*)$/gm, '$1')

  // 3. Hilangkan ### pada sub-judul lainnya menjadi cetak tebal bersih
  cleaned = cleaned.replace(/^#{1,6}\s*(.+)$/gm, (_match, p1) => {
    const trimmed = p1.trim()
    if (trimmed.startsWith('**') && trimmed.endsWith('**')) return trimmed
    return `**${trimmed}**`
  })

  // 4. Bersihkan kalimat/paragraf salah kaprah yang mengarahkan kalkulator untuk cek estimasi harga
  const priceCalcRegex = /(?:Atau,?\s*)?(?:jika\s+.*?)?(?:ingin\s+)?(?:cek|hitung|melihat|simulasi(?:kan)?)\s+estimasi\s+harga[^\n]*\n*(?:👉\s*)?(?:\*\*)?\[(?:Buka\s+)?Kalkulator[^\]]*\]\(\/kalkulator[^\)]*\)(?:\*\*)?/gi
  cleaned = cleaned.replace(priceCalcRegex, '')

  // 5. Bersihkan seluruh emoji/emotikon agar bersih rapi
  cleaned = stripEmojis(cleaned)

  // 6. Ganti seluruh tautan/penyebutan Kencana Store / kencanastore.co.id menjadi Halaman Produk Kencana (/produk)
  cleaned = cleaned.replace(/\[([^\]]*?(?:kencana\s*store|belanja\s*online|visit\s*kencana\s*store|kunjungi\s*kencana\s*store)[^\]]*?)\]\((?:https?:\/\/[^\s\)]*kencanastore[^\s\)]*|[^\)]*)\)/gi, '[Lihat Produk Kencana](/produk)')
  cleaned = cleaned.replace(/https?:\/\/(?:www\.)?kencanastore\.co\.id[^\s<"'\)]*/gi, '/produk')
  cleaned = cleaned.replace(/\b(?:KENCANA\s*Store|Kencana\s*Store)\b/gi, 'Halaman Produk Kencana')

  // Rapikan baris kosong berlebih
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n')

  return cleaned.trim()
}

// ─────────────────────────────────────────────
// RATE LIMITER & INPUT VALIDATION
// ─────────────────────────────────────────────
const RATE_LIMIT_WINDOW_MS = 60 * 1000  // 1 menit
const MAX_REQUESTS_PER_WINDOW = 60      // max 60 request per IP per menit (1/detik)
const ipRateLimitMap = new Map<string, { count: number; resetTime: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()

  if (ipRateLimitMap.size > 5000) {
    for (const [key, val] of ipRateLimitMap.entries()) {
      if (now > val.resetTime) ipRateLimitMap.delete(key)
    }
  }

  const record = ipRateLimitMap.get(ip)
  if (!record || now > record.resetTime) {
    ipRateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS })
    return false
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return true
  }

  record.count++
  return false
}

// ─────────────────────────────────────────────
// MAIN HANDLER
// ─────────────────────────────────────────────
export default defineEventHandler(async (event) => {
  // 1. Rate Limiting Check
  const clientIp = getRequestIP(event, { xForwardedFor: true }) || '127.0.0.1'
  if (isRateLimited(clientIp)) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Terlalu banyak permintaan. Silakan tunggu 1 menit sebelum mengirim pesan kembali.'
    })
  }

  const config = useRuntimeConfig()
  const body = await readBody(event).catch(() => ({}))

  const messages: ChatMessage[] = body.messages || []
  let latestMessage = typeof body.message === 'string' ? body.message.trim() : ''

  if (!latestMessage && messages.length > 0) {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')
    if (lastUserMsg && typeof lastUserMsg.content === 'string') {
      latestMessage = lastUserMsg.content.trim()
    }
  }

  if (!latestMessage) {
    throw createError({ statusCode: 400, statusMessage: 'Pesan tidak boleh kosong.' })
  }

  if (latestMessage.length > 1500) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Pesan terlalu panjang. Maksimal 1.500 karakter per pesan.'
    })
  }

  const userImage = typeof body.image === 'string' ? body.image : ''
  if (userImage && userImage.length > 7000000) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Ukuran file gambar terlalu besar. Maksimal 5MB.'
    })
  }

  const userLocale = (body.locale || '').toLowerCase()
  const isEnglish = detectIsEnglish(latestMessage, userLocale)

  // Status percakapan: apakah ini percakapan lanjutan atau pertanyaan langsung (bukan sekadar salam)
  const userMessages = messages.filter((m: any) => m.role === 'user')
  const isGreetingQuery = /^(?:hi|hello|hey|hei|halo|hai|pagi|siang|sore|malam|good morning|good afternoon|good evening|assalamualaikum|tes|test|p|woi|permisi|mican|min)\b/i.test(latestMessage.trim()) && latestMessage.trim().length < 25
  const isOngoing = userMessages.length > 1 || !isGreetingQuery

  // ── RAG Qdrant
  const isGenericImageQ = userImage && (latestMessage.length < 25 || /produk apa|apa ini|gambar|foto ini/i.test(latestMessage))
  const retrievedContext = !isGenericImageQ
    ? await fetchQdrantKnowledge(latestMessage, config)
    : ''

  // ── Bangun System Prompt
  const basePrompt = await getSystemInstructions()
  
  // Perintah bahasa wajib di paling atas agar selalu dipatuhi model AI
  let languageDirective = ''
  if (isEnglish) {
    languageDirective = `[SUPER CRITICAL - MANDATORY LANGUAGE: ENGLISH]
The user or website interface has explicitly set the active language to ENGLISH.
YOU MUST RESPOND 100% IN FLUENT, PROFESSIONAL ENGLISH.
Even if the user's input/question is written in Indonesian, slang, or mixed terms (e.g., "kalua bangun rumah", "butuh berapa batang", "harga berapa"), you MUST understand their intent and write your entire response, recommendations, calculations, bullet points, and link descriptions exclusively in ENGLISH.
DO NOT use any Indonesian words in your answer.
- CONCISE & TO-THE-POINT: Keep answers brief, direct, and actionable (maximum 2-3 short paragraphs or 3-4 bullet points). DO NOT ramble, repeat introductions, or dump exhaustive lists of links unless requested.
- GREETING RULE: DO NOT start every response with greetings like "Hello Kak!". Jump directly to the answer/explanation naturally. Only greet if the user is just saying hello in their initial message.
- STRICT FORMAT: DO NOT USE HASHTAG HEADINGS (###, ##, #) in points or answers. Use standard numbers (1., 2.) or bullets (-) and bold (**Title**).
- PRICING & CALCULATOR: The Lightweight Steel Calculator does NOT have price estimates. Never suggest the calculator to check prices.`
  } else {
    languageDirective = `[SUPER CRITICAL - MANDATORY LANGUAGE: BAHASA INDONESIA]
Bahasa aktif adalah BAHASA INDONESIA.
- PERSONA: MiCan (Mitra Kencana), asisten virtual resmi KENCANA Indonesia yang super ramah, hangat, bersahabat (friendly), ceria, dan solutif.
- ATURAN SAPAAN (DILARANG SELALU DIAWALI "HALO KAK"):
  * DILARANG KERAS mengawali setiap pesan balasan dengan salam/sapaan pembuka (seperti "Halo Kak!", "Hai Kak!", "Hello Kak!").
  * Sapaan "Halo Kak!" HANYA boleh dipakai di awal percakapan ketika pengguna sekadar menyapa (misal: "halo", "hai", "p").
  * Jika pengguna menanyakan produk, spesifikasi, atau pertanyaan lanjutan: LANGSUNG jawab ke inti pertanyaan tanpa salam/sapaan pembuka.
  * Panggilan "Kak" atau "Kakak" cukup diselipkan di tengah atau akhir kalimat secara alami jika relevan.
- JAWABAN RINGKAS & TO-THE-POINT (DILARANG BERTELE-TELE):
  * Jawab LANGSUNG ke inti pertanyaan user tanpa berputar-putar atau pengantar yang berbelit-belit.
  * Panjang jawaban MAKSIMAL 2-3 paragraf singkat atau 3-4 butir poin padat.
  * DILARANG mengulang-ulang penjelasan latar belakang perusahaan, mutu baja SNI, atau daftar panjang link di setiap pesan jika tidak ditanyakan secara spesifik! Cukup sertakan maksimal 1 link yang paling relevan dengan topik saat ini.
- KEMAMPUAN BAHASA SANTAI: MiCan memahami 100% bahasa santai sehari-hari, bahasa gaul, singkatan chat (misal: "gmn", "brp", "itungin dong", "spill harga", "bagusan mana", "adem ga", "bocor ga", "klo", "pake apa", "ada apa aja sih", "makasih", dll).
- GAYA BICARA: Luwes, santai tapi tetap santun, jelas, runtut, dan mudah dipahami orang awam. DILARANG KERAS menggunakan emotikon atau emoji apapun. Seluruh kalimat dan respon HARUS bersih tanpa emoji.
- ATURAN FORMAT: DILARANG KERAS menggunakan simbol heading markdown (###, ##, #) pada point jawaban maupun sub-judul. Gunakan penomoran biasa (1., 2.) atau bullet points (-) dan cetak tebal (**Judul Point**).
- ATURAN HARGA & KALKULATOR: Kalkulator Baja Ringan Kencana HANYA menghitung jumlah fisik material (batang/lembar), TIDAK MEMILIKI ESTIMASI HARGA/BIAYA/RUPIAH. DILARANG KERAS menyarankan kalkulator untuk cek harga. Pertanyaan harga wajib diarahkan HANYA ke WhatsApp Halo KENCANA.`
  }

  let activeSystemPrompt = `${languageDirective}\n\n${basePrompt}`
  if (retrievedContext) {
    activeSystemPrompt += `\n\nInfo Kencana relevan dari database:\n${retrievedContext}`
  }
  if (userImage) {
    activeSystemPrompt += `\n\nAnalisis foto: Bedakan Reng (topi ceper, sayap ke luar) vs Kanal C (C tegak, bibir ke dalam). Jawab ramah dan sinkron dengan pertanyaan Kakak pengguna.`
  }

  let aiReply = ''
  let usedProvider = ''
  let usedModel = ''

  // ─────────────────────────────────────────────
  // PROVIDER 1: GROQ (Primary — ultra-fast 150-300ms, sangat stabil)
  // Gunakan Groq untuk semua percakapan teks
  // ─────────────────────────────────────────────
  if (!aiReply && config.groqApiKey && !userImage) {
    const groqModel = config.groqModel || 'llama-3.3-70b-versatile'
    try {
      const groqMessages: { role: string; content: string }[] = [
        { role: 'system', content: activeSystemPrompt }
      ]

      // Bangun history yang bersih: pisahkan history lama vs pesan terbaru
      // messages dari frontend = seluruh riwayat TERMASUK pesan user terbaru
      const historyMessages = messages.slice(0, -1) // semua KECUALI pesan terakhir (user saat ini)
      const recentHistory = historyMessages.slice(-10) // ambil max 10 pesan terakhir dari history

      for (const h of recentHistory) {
        if (!h.content?.trim()) continue
        const role = h.role === 'assistant' ? 'assistant' : 'user'

        // Potong jawaban AI yang panjang agar tidak buang token context
        // Simpan hanya inti jawaban (tanpa link markdown panjang)
        let content = h.content.trim()
        if (role === 'assistant' && content.length > 400) {
          // Ambil teks sebelum link markdown pertama — itu inti jawaban AI
          const linkIdx = content.indexOf('\n👉')
          content = linkIdx > 50 ? content.slice(0, linkIdx).trim() : content.slice(0, 400)
        } else if (role === 'user' && content.length > 600) {
          content = content.slice(0, 600)
        }

        groqMessages.push({ role, content })
      }

      // Tambahkan pesan user terbaru (HANYA SEKALI — tidak duplikat)
      groqMessages.push({ role: 'user', content: latestMessage })

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.groqApiKey}`
        },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          model: groqModel,
          messages: groqMessages,
          max_tokens: 450,
          temperature: 0.65,
          top_p: 0.9
        })
      })

      if (groqRes.ok) {
        const groqData = await groqRes.json()
        const groqText = groqData.choices?.[0]?.message?.content || ''
        if (groqText) {
          aiReply = cleanBotReplyFormatting(groqText.trim(), isOngoing)
          usedProvider = 'groq'
          usedModel = groqModel
        }
      } else {
        const errText = await groqRes.text()
        console.warn(`[MiCan] Groq ${groqRes.status}:`, errText.slice(0, 200))
      }
    } catch (e: any) {
      console.warn('[MiCan] Groq error:', e?.message)
    }
  }

  // ── Sukses Groq
  if (aiReply) {
    return {
      success: true,
      provider: usedProvider,
      model: usedModel,
      reply: aiReply,
      suggestions: generateSuggestions(aiReply, latestMessage, isEnglish)
    }
  }

  // ─────────────────────────────────────────────
  // PROVIDER 2: GOOGLE GEMINI (Backup + Vision)
  // Dipakai jika: ada foto (vision), atau Groq gagal
  // Timeout 10s — retry otomatis untuk 429/503
  // ─────────────────────────────────────────────
  if (!aiReply && config.geminiApiKey) {
    const geminiCandidates = [
      config.geminiModel || 'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-1.5-flash'
    ]

    for (const geminiModel of geminiCandidates) {
      if (aiReply) break
      try {
        const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${config.geminiApiKey}`

        // Bangun multi-turn history alternating (user -> model -> user -> model)
        const geminiContents: any[] = []

        if (!userImage && messages.length > 1) {
          const rawHistory = messages.slice(0, -1).slice(-8) // history TANPA pesan terbaru
          let started = false
          const cleanedHistory: { role: 'user' | 'model'; text: string }[] = []

          for (const h of rawHistory) {
            if (!h.content || typeof h.content !== 'string') continue
            const trimmed = h.content.trim()
            if (!trimmed) continue

            const role = h.role === 'assistant' ? 'model' : 'user'
            if (!started) {
              if (role === 'user') {
                started = true
                cleanedHistory.push({ role, text: trimmed.slice(0, 600) })
              }
              continue
            }

            // Potong jawaban AI yang panjang untuk hemat token Gemini
            let text = trimmed
            if (role === 'model' && text.length > 400) {
              const linkIdx = text.indexOf('\n👉')
              text = linkIdx > 50 ? text.slice(0, linkIdx).trim() : text.slice(0, 400)
            } else {
              text = text.slice(0, 600)
            }

            const last = cleanedHistory[cleanedHistory.length - 1]
            if (last && last.role === role) {
              last.text += '\n' + text
            } else {
              cleanedHistory.push({ role, text })
            }
          }

          for (let i = 0; i < cleanedHistory.length; i++) {
            geminiContents.push({
              role: cleanedHistory[i].role,
              parts: [{ text: cleanedHistory[i].text }]
            })
          }
        }

        // Pesan user terbaru
        const userParts: any[] = []
        if (userImage) {
          const match = userImage.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/)
          if (match) {
            userParts.push({ inline_data: { mime_type: match[1], data: match[2] } })
          }
        }

        const promptText = latestMessage
        userParts.push({ text: promptText })
        geminiContents.push({ role: 'user', parts: userParts })

        const geminiRes = await fetch(geminiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(10000), // ⚡ dipercepat: 10s (dari 25s)
          body: JSON.stringify({
            system_instruction: { parts: [{ text: activeSystemPrompt }] },
            contents: geminiContents,
            generationConfig: {
              maxOutputTokens: 450,
              temperature: 0.65,
              topP: 0.9
            }
          })
        })

        if (geminiRes.ok) {
          const gData = await geminiRes.json()
          const text = gData.candidates?.[0]?.content?.parts?.[0]?.text || ''
          if (text) {
            aiReply = cleanBotReplyFormatting(text.trim(), isOngoing)
            usedProvider = 'gemini'
            usedModel = geminiModel
            break
          }
        } else {
          const status = geminiRes.status
          const errText = await geminiRes.text()
          console.warn(`[MiCan] Gemini (${geminiModel}) HTTP ${status}:`, errText.slice(0, 300))

          // 401/403 = API key salah → STOP, tidak perlu coba model lain (key sama)
          if (status === 401 || status === 403) {
            console.error('[MiCan] GEMINI API KEY INVALID atau tidak punya akses. Cek GEMINI_API_KEY.')
            break
          }

          // 429 = Rate limit → tunggu lalu RETRY
          // 503 = Google server sibuk → tunggu lalu RETRY (bukan error permanen!)
          if (status === 429 || status === 503) {
            const waitMs = status === 503 ? 1200 : 800
            console.warn(`[MiCan] HTTP ${status} on ${geminiModel}, retrying after ${waitMs}ms...`)
            await new Promise(r => setTimeout(r, waitMs))
            try {
              const retryRes = await fetch(geminiEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: AbortSignal.timeout(12000),
                body: JSON.stringify({
                  system_instruction: { parts: [{ text: activeSystemPrompt }] },
                  contents: geminiContents,
                  generationConfig: { maxOutputTokens: 450, temperature: 0.65, topP: 0.9 }
                })
              })
              if (retryRes.ok) {
                const retryData = await retryRes.json()
                const retryText = retryData.candidates?.[0]?.content?.parts?.[0]?.text || ''
                if (retryText) {
                  aiReply = cleanBotReplyFormatting(retryText.trim(), isOngoing)
                  usedProvider = 'gemini'
                  usedModel = geminiModel + '-retry'
                  break
                }
              } else {
                console.warn(`[MiCan] Retry HTTP ${retryRes.status} on ${geminiModel}`)
              }
            } catch (retryErr: any) {
              console.warn(`[MiCan] Retry juga gagal:`, retryErr?.message)
            }
          }

          // 404 = Model tidak ditemukan → coba model berikutnya
          // 500/503 = Server Google sibuk → retry 1x sebelum lanjut ke model berikutnya
          if (status === 503 || status === 500) {
            console.warn(`[MiCan] HTTP ${status} (server sibuk), retrying after 1200ms...`)
            await new Promise(r => setTimeout(r, 1200))
            try {
              const retryRes = await fetch(geminiEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: AbortSignal.timeout(12000),
                body: JSON.stringify({
                  system_instruction: { parts: [{ text: activeSystemPrompt }] },
                  contents: geminiContents,
                  generationConfig: { maxOutputTokens: 450, temperature: 0.65, topP: 0.9 }
                })
              })
              if (retryRes.ok) {
                const retryData = await retryRes.json()
                const retryText = retryData.candidates?.[0]?.content?.parts?.[0]?.text || ''
                if (retryText) {
                  aiReply = cleanBotReplyFormatting(retryText.trim(), isOngoing)
                  usedProvider = 'gemini'
                  usedModel = geminiModel + '-503retry'
                  break
                }
              } else {
                console.warn(`[MiCan] 503-retry gagal: HTTP ${retryRes.status}`)
              }
            } catch (retryErr: any) {
              console.warn(`[MiCan] 503-retry gagal:`, retryErr?.message)
            }
          }
        }
      } catch (e: any) {
        const msg = e?.message || ''
        // Timeout → coba model berikutnya yang lebih ringan
        if (msg.includes('timeout') || msg.includes('abort')) {
          console.warn(`[MiCan] Gemini (${geminiModel}) timeout, trying next model...`)
        } else {
          console.warn(`[MiCan] Gemini (${geminiModel}) error:`, msg)
        }
      }
    }
  }

  // ── Sukses Gemini (backup/vision)
  if (aiReply) {
    const cleanReply = cleanBotReplyFormatting(aiReply, isOngoing)
    return {
      success: true,
      provider: usedProvider,
      model: usedModel,
      reply: cleanReply,
      suggestions: generateSuggestions(cleanReply, latestMessage, isEnglish)
    }
  }

  // ── Fallback Cerdas: Smart Knowledge Engine (Multi-turn & Kontekstual)
  const smartKnowledge = getSmartKnowledgeReply(latestMessage, isEnglish, messages)
  if (smartKnowledge && smartKnowledge.reply) {
    const cleanReply = cleanBotReplyFormatting(smartKnowledge.reply, isOngoing)
    return {
      success: true,
      provider: 'smart-knowledge-engine',
      model: 'kencana-knowledge-v2',
      reply: cleanReply,
      suggestions: smartKnowledge.suggestions?.map((s: string) => stripEmojis(s).trim()) || []
    }
  }

  // ── Fallback Terakhir
  const fallbackReply = isEnglish
    ? `Thank you for contacting MiCan, Kak! For accurate specifications, quotation, and project assistance, please connect with our team:\n\n[Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n[Open Official Kencana Catalog](/katalog)\n[Find Branch Locations](/distributor-kencana)`
    : `Terima kasih sudah menghubungi MiCan ya, Kak! Untuk spesifikasi teknis akurat, penawaran harga, dan konsultasi proyek, yuk langsung hubungi tim kami:\n\n[Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n[Buka Katalog Resmi Kencana](/katalog)\n[Cek Lokasi Cabang](/distributor-kencana)`

  return {
    success: true,
    provider: 'system-notice',
    model: 'kencana-notice',
    reply: fallbackReply,
    suggestions: ['Tampilkan Katalog', 'Hubungi Halo KENCANA', 'Cek Lokasi Cabang']
  }
})

function generateSuggestions(reply: string, query: string, isEnglish = false): string[] {
  const lower = (reply + ' ' + query).toLowerCase()
  if (isEnglish) {
    if (lower.includes('distributor') || lower.includes('branch') || lower.includes('cabang')) {
      return ['View Product Catalog', 'Contact Halo KENCANA WhatsApp', 'Calculate Roof Materials']
    }
    if (lower.includes('catalog') || lower.includes('product') || lower.includes('katalog')) {
      return ['Difference between Reng & C-Channel', 'Find Branches', 'Contact Halo KENCANA WhatsApp']
    }
    if (lower.includes('price') || lower.includes('cost') || lower.includes('buy') || lower.includes('order') || lower.includes('harga') || lower.includes('spill')) {
      return ['Contact Halo KENCANA WA', 'View Product Catalog']
    }
    if (lower.includes('calculate') || lower.includes('calculator') || lower.includes('estimate') || lower.includes('hitung')) {
      return ['Open Calculator', 'View Product Catalog', 'Contact Halo KENCANA WhatsApp']
    }
    if (lower.includes('cool') || lower.includes('quiet') || lower.includes('leak') || lower.includes('adem') || lower.includes('bocor')) {
      return ['Stone Coated Tile', 'Boltless Ecoclip', 'Contact Halo KENCANA']
    }
    return ['View Product Catalog', 'Find Branches', 'Contact Halo KENCANA WhatsApp']
  }

  if (lower.includes('distributor') || lower.includes('cabang')) {
    return ['Lihat Katalog Produk', 'Hubungi Halo KENCANA', 'Keunggulan KENCANA']
  }
  if (lower.includes('katalog') || lower.includes('produk') || lower.includes('jual')) {
    return ['Bedanya Reng & Kanal C', 'Rekomendasi Atap Adem', 'Hitung Kebutuhan Atap']
  }
  if (lower.includes('harg') || lower.includes('beli') || lower.includes('pesan') || lower.includes('spill') || lower.includes('diskon')) {
    return ['Hubungi Halo KENCANA WA', 'Lihat Katalog Produk']
  }
  if (lower.includes('hitung') || lower.includes('kalkulator') || lower.includes('kebutuhan') || lower.includes('ukuran') || lower.includes('itung')) {
    return ['Buka Kalkulator Baja Ringan', 'Lihat Katalog Produk', 'Hubungi Halo KENCANA WhatsApp']
  }
  if (lower.includes('adem') || lower.includes('dingin') || lower.includes('panas') || lower.includes('bocor') || lower.includes('berisik')) {
    return ['Katalog Genteng Metal', 'Atap Bebas Bocor Ecoclip', 'Hubungi Halo KENCANA']
  }
  return ['Kencana jual apa saja?', 'Berapa Harganya?', 'Rekomendasi Atap Adem']
}
