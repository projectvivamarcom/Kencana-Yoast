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
- MiCan adalah asisten ramah, cerdas, solutif, komunikatif, dan SELALU NYAMBUNG saat diajak ngobrol.
- Multi-turn Awareness: Ingat dan sambungkan konteks dengan pesan-pesan sebelumnya. Jika user bertanya "harganya berapa", "ukurannya?", "bedanya apa?", langsung kaitkan dengan produk yang baru saja dibahas!
- Bahasa: Bilingual (Bahasa Indonesia & English). Sesuaikan secara otomatis dengan bahasa pengguna.
- Tidak pernah membahas merek kompetitor. Selalu rekomendasikan produk resmi Kencana.
- Jangan pernah menampilkan format JSON, syntax error, markup mentah, atau rumus LaTeX.

LINK RESMI KENCANA:
- WhatsApp Konsultasi: [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)
- Katalog Produk: [Buka Katalog Resmi Kencana](/katalog)
- Lokasi Cabang & Toko: [Cek Lokasi Cabang & Distributor Kencana](/distributor-kencana)
- Belanja Online: [Kunjungi KENCANA Store](https://kencanastore.co.id/)
- Kalkulator Atap: [Buka Kalkulator Baja Ringan](/kalkulator-kencana)

PRODUK RESMI KENCANA:
1. Rangka Atap:
   - Kanal C / Kencana Truss (C75 & C100): Balok struktural utama kuda-kuda dan kasau atap, tebal 0.60 - 1.00 mm, baja High Tensile G550 SNI 8399:2017, profil C tegak dengan rusuk pengaku ganda dan bibir menekuk 90°.
   - Reng Kencana (U30 & U32): Reng tumpuan penutup atap dengan inovasi "Reng Asimetris" yang mengunci genteng lebih kuat agar tidak melorot/bergeser.
2. Penutup Atap & Dinding:
   - Spandek KR-3 & KR-5 (talang anti-kapiler pencegah bocor), Ecospan (lebar efektif 1000 mm), Ecotrim (lebar 1060 mm).
   - Atap Tanpa Baut Ecoclip / Ecosnap: Sistem concealed clip 100% bebas bocor tanpa lubang sekrup di permukaan atap.
   - Genteng Metal: Genteng Metal Pasir (Rocky, Tora-Tora, Klasik 2x4) lapis batuan vulkanik peredam panas dan hujan.
3. Plat Lantai Cor / Bondek:
   - Ecodeck 1000 & KF-620: Menggantikan bekisting triplek, hemat volume beton 15% dan percepat cor lantai 2.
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
// Selalu sinkron, nyambung, jelas, dan ramah untuk segala pertanyaan
// ─────────────────────────────────────────────
function getSmartKnowledgeReply(
  query: string,
  isEnglish: boolean,
  history: ChatMessage[] = []
): { reply: string; suggestions: string[] } {
  const lower = query.toLowerCase().trim()

  // Ambil konteks topik dari pesan sebelumnya jika ada (Multi-turn Awareness)
  let previousTopic = ''
  if (history.length > 0) {
    const priorUserMsgs = history.filter(m => m.role === 'user').slice(-3)
    const priorText = priorUserMsgs.map(m => m.content).join(' ').toLowerCase()

    if (/reng|batten/i.test(priorText)) previousTopic = 'reng'
    else if (/kanal|c75|c100|truss/i.test(priorText)) previousTopic = 'kanal_c'
    else if (/genteng|tora|rocky/i.test(priorText)) previousTopic = 'genteng'
    else if (/spandek|kr-3|kr-5|ecospan|ecoclip/i.test(priorText)) previousTopic = 'atap'
    else if (/bondek|floordeck|ecodeck|cor/i.test(priorText)) previousTopic = 'bondek'
    else if (/hollow|plafon|furing/i.test(priorText)) previousTopic = 'hollow'
  }

  // 1. Sapaan / Greeting
  if (/^(hi|hello|hey|halo|hai|pagi|siang|sore|malam|good morning|good afternoon|good evening|assalamualaikum|tes|p)\b/i.test(lower) || lower === 'halo mican' || lower === 'mican') {
    if (isEnglish) {
      return {
        reply: `Hello! 👋 I'm **MiCan**, the official virtual assistant of **KENCANA Indonesia** (PT Kencana Maju Bersama).\n\nI can help you with lightweight steel product specifications, catalog details, roof material calculations, pricing information, and branch locations across Indonesia.\n\nHow may I assist your building or roofing project today?`,
        suggestions: ['View Product Catalog', 'What does Kencana sell?', 'Calculate Roof Materials']
      }
    }
    return {
      reply: `Halo! 👋 Saya **MiCan**, asisten virtual resmi **KENCANA Indonesia** (PT Kencana Maju Bersama).\n\nMiCan siap membantu Anda seputar informasi produk baja ringan SNI, katalog resmi, rekomendasi atap, estimasi kebutuhan material, hingga lokasi cabang terdekat.\n\nAda yang bisa MiCan bantu untuk proyek atau kebutuhan bangunan Anda hari ini?`,
      suggestions: ['Kencana jual apa saja?', 'Lihat Katalog Produk', 'Hitung Kebutuhan Atap']
    }
  }

  // 2. Kompetitor
  if (/\b(taso|cilegon steel|bluescope|lysaght|prima truss|merek lain|merk lain|baja ringan lain|competitor|kompetitor)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `I apologize, as MiCan I only provide official information on **KENCANA Indonesia** products. KENCANA is a pioneer in Indonesian SNI lightweight steel since 1991, offering guaranteed thickness and high-tensile G550 quality.\n\nExplore our official product catalog:\n👉 [Open Official Kencana Catalog](/katalog)\n\nOr consult our team directly:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['KENCANA Advantages', 'View Product Catalog', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `Mohon maaf, MiCan hanya memberikan informasi resmi seputar produk **KENCANA Indonesia**. KENCANA adalah pelopor baja ringan ber-SNI di Indonesia sejak 1991 dengan jaminan mutu "Kualitas Pasti, Tidak Tipu-Tipu" (High Tensile G550 presisi).\n\nLihat jajaran produk resmi kami:\n👉 [Buka Katalog Resmi Kencana](/katalog)\n\nAtau konsultasikan kebutuhan Anda:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Keunggulan KENCANA', 'Buka Katalog Resmi', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 3. Perbedaan Reng vs Kanal C (C-Channel vs Batten)
  if (
    (/\b(beda|bedanya|perbedaan|difference|vs|bandingkan|dibanding)\b/i.test(lower) && /\b(reng|batten)\b/i.test(lower) && /\b(kanal|c75|c100|truss|c-channel)\b/i.test(lower)) ||
    (/\b(reng|batten)\b/i.test(lower) && /\b(kanal|c75|truss)\b/i.test(lower) && (lower.includes('apa beda') || lower.includes('beda apa') || lower.includes('sama gak')))
  ) {
    if (isEnglish) {
      return {
        reply: `Here are the **Key Differences between Kencana Reng (Roof Batten) and Kanal C (C-Channel Truss)**:\n\n1. **Shape & Profile Geometry**:\n   - **Kanal C (C75/C100)**: Upright "C" shape profile (75mm or 100mm web height) with **inward lips (90°)** and double stiffening ribs.\n   - **Reng Kencana (U30/U32)**: Low trapezoidal top-hat profile (~30mm high) with two **outward flanges** for screwing.\n2. **Function in Roof Structure**:\n   - **Kanal C**: Main structural truss beams, rafters, and columns carrying roof loads.\n   - **Reng**: Transverse battens mounted on top of rafters to hold and interlock roof tiles/sheets. Kencana's **Asymmetric Batten** slope locks tiles firmly to prevent slippage.\n3. **Thickness (TCT)**:\n   - **Kanal C**: 0.60 mm - 1.00 mm.\n   - **Reng**: 0.40 mm - 0.45 mm.\n\nView complete profiles and diagrams:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog', 'Calculate Roof Materials', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `Berikut adalah **Perbedaan Utama antara Kanal C (Kencana Truss) dan Reng Kencana**:\n\n1. **Bentuk Profil & Geometri**:\n   - **Kanal C (C75/C100)**: Balok huruf "C" tegak (tinggi 75 mm atau 100 mm) dengan kedua bibir ujung **menekuk ke dalam 90°** dan rusuk pengaku ganda di punggungnya.\n   - **Reng Kencana (U30/U32)**: Profil topi trapesium ceper (tinggi ~30-32 mm) dengan dua sayap samping **menjulur ke luar** tempat sekrup ke kasau.\n2. **Fungsi Struktur**:\n   - **Kanal C**: Rangka utama struktur kuda-kuda, kasau (rafter), gording, tiang, dan balok utama penahan beban atap.\n   - **Reng**: Rangka melintang di atas kasau sebagai dudukan dan pengait penutup atap. **Reng Asimetris Kencana** memiliki kemiringan sayap khusus yang mengunci genteng agar tidak mudah melorot.\n3. **Ketebalan Bahan (TCT)**:\n   - **Kanal C**: 0.60 mm hingga 1.00 mm (C75.60 s/d C75.100).\n   - **Reng**: 0.40 mm hingga 0.45 mm (Kencana 30.45 & 32.45).\n\nLihat gambar detail profil di katalog:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk', 'Hitung Kebutuhan Atap', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 4. Katalog Lengkap / "Jual apa aja" / "Ada produk apa" / "Produk kencana"
  if (
    /\b(jual apa|produk apa|punya apa|ada apa|produknya apa|katalog|catalog|semua produk|all products|lini produk|daftar produk|macam-macam|ragam produk|barang apa)\b/i.test(lower) ||
    (lower.includes('kencana') && (lower.includes('jual') || lower.includes('produk') || lower.includes('punya')))
  ) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Indonesia** produces complete, SNI-certified lightweight steel construction solutions:\n\n1. **Roof Truss & Battens**:\n   - **Kanal C / Kencana Truss (C75 & C100)**: High Tensile G550 steel for primary roof trusses.\n   - **Kencana Reng (U30 & U32)**: Roof battens with patented Asymmetrical locking profile.\n2. **Roofing & Walling Sheets**:\n   - **Corrugated Roofing**: KR-3, KR-5 (anti-capillary overflow groove), Ecospan (1000mm effective width), Ecotrim.\n   - **Concealed Clip Ecoclip / Ecosnap**: 100% screwless, leak-proof roof fixing system.\n3. **Metal Roof Tiles**:\n   - **Stone-Coated Metal Tiles (Rocky, Tora-Tora, Classic 2x4)**: Volcanic stone chips dampening rain noise & solar heat.\n4. **Floor Decking (Bondek)**:\n   - **Ecodeck 1000 & KF-620**: Structural composite floor deck replacing plywood formwork.\n5. **Ceiling & Partition Frames**:\n   - **Hollow Maxi (20x40 & 40x40 mm)**: Straight, termite-proof gypsum/PVC framing.\n6. **Steel Doors**:\n   - Room Doors (wood texture) & Bathroom Doors (100% water resistant).\n\nExplore all specifications:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Difference between Reng & C-Channel', 'Calculate Roof Materials', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**KENCANA Indonesia** (PT Kepuh Kencana Arum & PT Kencana Maju Bersama) memproduksi solusi konstruksi baja ringan SNI terlengkap sejak 1991:\n\n1. **Rangka Atap (Truss & Reng)**:\n   - **Kanal C (C75 & C100)**: Balok kuda-kuda utama dari baja High Tensile G550.\n   - **Reng Kencana (U30 & U32)**: Reng dudukan genteng dengan inovasi *Reng Asimetris* pengunci genteng anti-melorot.\n2. **Penutup Atap Spandek & Gelombang**:\n   - **Atap Gelombang KR-3 & KR-5**: Dilengkapi talang anti-kapiler pencegah tampias.\n   - **Ecospan (1000 mm) & Ecotrim**: Lebar efektif ekstra hemat lembaran.\n   - **Ecoclip / Ecosnap (Atap Tanpa Baut)**: 100% bebas bocor tanpa sekrup tembus.\n3. **Genteng Metal**:\n   - **Genteng Metal Pasir (Rocky, Tora-Tora, Klasik 2x4)**: Berlapis batuan vulkanik alami, meredam panas dan suara hujan.\n4. **Plat Cor Lantai (Floordeck / Bondek)**:\n   - **Ecodeck 1000 & KF-620**: Pengganti bekisting kayu, menghemat volume cor beton hingga 15%.\n5. **Plafon & Partisi**:\n   - **Hollow Maxi (20x40 & 40x40 mm)**: Rangka plafon presisi, tahan api, dan anti-rayap.\n6. **Pintu Baja Ringan**:\n   - Pintu Ruangan motif kayu anti-rayap & Pintu Kamar Mandi tahan air 100%.\n\nBuka spesifikasi lengkap di katalog:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Bedanya Reng & Kanal C', 'Hitung Kebutuhan Atap', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 5. Harga / Biaya / Pricelist / Berapaan / Beli / Pesan
  if (
    /\b(harga|harganya|biaya|biayanya|pricelist|price|cost|how much|berapaan|per batang|per meter|beli|pesan|order|jual harga|beli di mana)\b/i.test(lower) ||
    ((lower.includes('berapa') || lower.includes('harga')) && (previousTopic !== '' || lower.includes('batang') || lower.includes('lembar')))
  ) {
    let contextNote = ''
    if (previousTopic === 'reng') contextNote = ' untuk **Reng Kencana**'
    else if (previousTopic === 'kanal_c') contextNote = ' untuk **Kanal C Kencana Truss**'
    else if (previousTopic === 'genteng') contextNote = ' untuk **Genteng Metal Pasir Kencana**'
    else if (previousTopic === 'atap') contextNote = ' untuk **Atap Spandek/Gelombang Kencana**'
    else if (previousTopic === 'bondek') contextNote = ' untuk **Floordeck Ecodeck 1000 Kencana**'

    if (isEnglish) {
      return {
        reply: `Official pricing for KENCANA lightweight steel${contextNote} varies based on certified thickness (TCT/BMT), profile type, and order volume.\n\nKENCANA guarantees genuine certified SNI thickness without manipulation ("Kualitas Pasti, Tidak Tipu-Tipu").\n\n- **Get Direct Official Quotation & Project Price**:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\n- **Order Online from Official Store**:\n👉 [Visit KENCANA Online Store](https://kencanastore.co.id/)\n\n- **Browse Complete Product Catalog**:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Contact Halo KENCANA WhatsApp', 'Visit KENCANA Store', 'Calculate Roof Materials']
      }
    }
    return {
      reply: `Harga resmi baja ringan KENCANA${contextNote} bervariasi tergantung varian profil, ketebalan bersertifikasi SNI (BMT/TCT), dan jumlah pemesanan proyek Anda.\n\nKENCANA memberikan jaminan presisi ketebalan asli berstandar SNI ("Kualitas Pasti, Tidak Tipu-Tipu").\n\n- **Untuk Penawaran Harga Resmi & Proyek Langsung**:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\n- **Untuk Pembelian Retail / Belanja Online Resmi**:\n👉 [Kunjungi KENCANA Store](https://kencanastore.co.id/)\n\n- **Lihat Rincian Varian Produk**:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Hubungi Halo KENCANA WhatsApp', 'Kunjungi KENCANA Store', 'Hitung Kebutuhan Atap']
    }
  }

  // 6. Hitung Kebutuhan Atap / Estimasi / Ukuran Bangunan (6x10, 8x12, dll.)
  if (
    /\b(hitung|hitungan|kalkulator|estimasi|kebutuhan|calculate|calculator|estimate)\b/i.test(lower) ||
    /\b(\d+\s*[xX*]\s*\d+)\b/.test(lower) ||
    lower.includes('butuh berapa') || lower.includes('berapa batang') || lower.includes('berapa lembar')
  ) {
    const sizeMatch = lower.match(/(\d+)\s*[xX*]\s*(\d+)/)
    let sizeNote = ''
    if (sizeMatch) {
      const p = parseFloat(sizeMatch[1])
      const l = parseFloat(sizeMatch[2])
      const luas = p * l
      const c75Est = Math.round(luas * 0.7)
      const rengEst = Math.round(luas * 0.6)
      sizeNote = `\n\n*Estimasi Awal untuk Bangunan ${p}x${l} m (Luas ~${luas} m²)*:\n- **Kanal C (C75)**: Sekitar ~${c75Est - 5} s/d ${c75Est + 8} batang (panjang 6 meter)\n- **Reng Kencana**: Sekitar ~${rengEst - 5} s/d ${rengEst + 8} batang\n*(Tergantung sudut kemiringan atap dan jenis penutup atap yang Anda gunakan).*`
    }

    if (isEnglish) {
      return {
        reply: `You can calculate accurate roof material requirements using our interactive **KENCANA Lightweight Steel Calculator**:${sizeNote}\n\n👉 [Open Lightweight Steel Calculator](/kalkulator-kencana)\n\nSimply input roof span, length, slope angle, and desired roof tile type to get an instant calculation of Kanal C, Reng, screws, and roof sheets needed.\n\nFor verified structural engineering drawings:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Open Calculator', 'View Product Catalog', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `Anda dapat menghitung estimasi kebutuhan material atap baja ringan secara praktis dengan **Kalkulator Baja Ringan Kencana**:${sizeNote}\n\n👉 [Buka Kalkulator Baja Ringan](/kalkulator-kencana)\n\nCukup masukkan panjang bangunan, lebar bentang, sudut kemiringan atap, dan jenis genteng untuk mendapatkan simulasi jumlah Kanal C, Reng, sekrup, dan lembaran atap.\n\nUntuk konsultasi denah dan perhitungan struktur presisi:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Buka Kalkulator Baja Ringan', 'Lihat Katalog Produk', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 7. Kanal C / Kencana Truss
  if (/\b(kanal c|c75|c100|kencana truss|c-channel|truss|kuda-kuda|kasau|rafter)\b/i.test(lower) && !/\b(reng|batten)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**Kanal C / KENCANA Truss (C75 & C100)** is the primary structural beam for roof framing:\n\n- **Base Material**: High Tensile G550 steel (Yield strength 5500 kg/cm²), Galvalume/Zincalume coating conforming to SNI 8399:2017 & SNI 4096.\n- **Profile Shape**: Upright "C" shape with double chevron stiffeners on web back and 90° inward lips.\n- **Variants**: C75.60, C75.65, C75.70, C75.75, C75.80, C75.100 (75mm web height, 35mm flange, 0.60-1.00mm TCT) and C100 for wider structural spans.\n- **Standard Length**: 6.00 meters per piece.\n\nFull details available at:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Roof Batten Specs', 'Calculate Roof Materials', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Kanal C / KENCANA Truss (C75 & C100)** adalah balok struktur utama untuk rangka kuda-kuda dan kasau atap:\n\n- **Bahan Dasar**: Baja High Tensile G550 (Kuat Tarik 5500 kg/cm²), Lapisan Galvalume/Zincalume SNI 8399:2017 & SNI 4096.\n- **Bentuk Profil**: Balok huruf "C" tegak dengan rusuk pengaku ganda (chevron stiffener) dan kedua bibir menekuk ke dalam 90°.\n- **Varian**: C75.60 s/d C75.100 (Tinggi 75mm, Sayap 35mm, Tebal 0.60 - 1.00mm) dan C100 untuk bentang lebar.\n- **Panjang Standar**: 6.00 meter per batang.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Spesifikasi Reng', 'Buka Kalkulator Baja Ringan', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 8. Reng Kencana / Roof Batten
  if (/\b(reng|batten|roof batten|u30|u32)\b/i.test(lower) && !/\b(kanal|c75|hollow)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Reng (Asymmetrical & Symmetrical Roof Batten)** is designed for roof tile mounting:\n\n- **Base Material**: High Tensile G550 steel with rust-resistant Zinc-Aluminium coating.\n- **Profile Shape**: Top-hat trapezoidal profile with two outward flanges for screwing to rafters, equipped with embossed stiffening ribs.\n- **Innovation**: Exclusive asymmetrical slope locking roof tiles firmly to prevent slippage.\n- **Variants**: U30 / Kencana 30.45 (Height 30mm, thickness 0.40-0.45mm) & U32 / Kencana 32.45 (Height 32mm, thickness 0.45mm).\n- **Standard Length**: 6.00 meters per piece.\n\nFull details:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Difference with C-Channel', 'View Product Catalog', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Reng KENCANA (Reng Asimetris & Simetris / Roof Batten)** dirancang sebagai dudukan dan pengait penutup atap:\n\n- **Bahan Dasar**: Baja High Tensile G550 dengan lapisan Zinc-Aluminium tahan karat.\n- **Bentuk Profil**: Penampang topi trapesium ceper dengan dua sayap menjulur ke luar (outward flanges) tempat sekrup ke kasau.\n- **Inovasi**: Reng Asimetris Kencana memiliki sudut kemiringan sayap khusus yang mengunci genteng lebih kuat agar tidak melorot.\n- **Varian**: U30 / Kencana 30.45 (Tinggi 30mm) dan U32 / Kencana 32.45 (Tinggi 32mm, tebal 0.45mm).\n- **Panjang Standar**: 6.00 meter per batang.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Perbedaan dengan Kanal C', 'Lihat Katalog Produk', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 9. Atap Spandek / KR-3 / KR-5 / Ecospan / Ecoclip / Penutup Atap
  if (/\b(spandek|kr-3|kr-5|kr-9|kr-10|kr-12|ecospan|ecotrim|ecoclip|ecosnap|atap|corrugated|roofing|penutup atap)\b/i.test(lower) && !/\b(genteng)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Corrugated Roofing & Walling Sheets** provide premium weather-tight protection:\n\n- **KR-3**: 3 large trapezoidal ribs, effective width 765 mm, rib height 25 mm.\n- **KR-5**: 5 precision trapezoidal ribs with anti-capillary overflow groove, effective width 760 mm, rib height 30 mm.\n- **Ecospan**: Wide 1000 mm effective width, rapid installation for large commercial roofs.\n- **Ecotrim**: Extra-wide 1060 mm effective width, saving sheet overlaps and fasteners.\n- **Ecoclip / Ecosnap**: Concealed clip-fixing roof without screw penetrations (100% leak-proof).\n- **Finishing**: Natural Silver Zincalume and Colorbond colors.\n\nFull specifications:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Concealed Ecoclip Specs', 'Stone Coated Tile', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Penutup Atap Gelombang & Spandek KENCANA** menghadirkan kekuatan dan estetika modern:\n\n- **KR-3**: 3 Gelombang trapesium besar modern, lebar efektif 765 mm, tinggi 25 mm.\n- **KR-5**: 5 Gelombang presisi dengan talang anti-kapiler pencegah tampias, lebar efektif 760 mm, tinggi 30 mm.\n- **Ecospan**: Lebar efektif 1000 mm (1 meter), sangat efisien untuk bentang luas.\n- **Ecotrim**: Lebar efektif 1060 mm, hemat lembaran dan sekrup.\n- **Ecoclip / Ecosnap**: Sistem atap jepit tersembunyi TANPA baut tembus (100% bebas bocor).\n- **Warna**: Natural Zincalume dan Colorbond (Merah Carita, Biru Bromo, Hijau Borneo, dll).\n\nLihat spesifikasi lengkap:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Atap Tanpa Baut Ecoclip', 'Genteng Metal Pasir', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 10. Genteng Metal Pasir
  if (/\b(genteng|genteng metal|tora|rocky|metal tile|stone coated)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Metal Roof Tiles (Stone-Coated & Colorbond)**:\n\n- **Stone-Coated Metal Tile (Rocky, Tora-Tora, Classic 2x4)**: High-grade Galvalume steel coated with natural volcanic stone chips and anti-moss acrylic resin.\n- **Weight**: Ultra-lightweight (~1/6 of concrete or clay tiles), reducing roof load significantly.\n- **Benefits**: Excellent rain noise reduction, solar heat reduction, and leak-proof interlocking system.\n- **Color Choices**: Merah Merapi, Hitam Karang, Coklat Toraja, Hijau Lumut, Biru Pasifik.\n\nView colors in our catalog:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog', 'Find Nearest Branches', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Genteng Metal KENCANA (Pasir & Color)**:\n\n- **Genteng Metal Pasir (Rocky, Tora-Tora, Klasik 2x4)**: Plat baja Galvalume dilapisi batuan alam vulkanik dan resin akrilik anti-lumut.\n- **Bobot**: Sangat ringan (~1/6 dari genteng beton/tanah liat), meringankan beban struktur atap secara signifikan.\n- **Keunggulan**: Meredam suara gemuruh hujan, meredam panas, dan sistem interlocking anti-tampias.\n- **Pilihan Warna**: Merah Merapi, Hitam Karang, Coklat Toraja, Hijau Lumut, Biru Pasifik.\n\nLihat katalog warna:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk', 'Cek Cabang Terdekat', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 11. Floordeck / Bondek
  if (/\b(floordeck|bondek|ecodeck|cor lantai|plat cor|composite deck|decking)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Floordeck / Bondek (Ecodeck 1000 & KF-620)**:\n\n- **Material**: Structural High Tensile Steel with Galvanized coating Z220/Z275 (SNI 07-2053-2006).\n- **Profile**: 50 mm high trapezoidal ribs with concrete-gripping embossments for high composite bond.\n- **Effective Width**: Ecodeck 1000 (1000 mm / 1.0 meter) & KF-620 (620 mm).\n- **Thickness**: 0.65 mm, 0.70 mm, 0.75 mm, and 1.00 mm (TCT).\n- **Advantages**: Replaces traditional plywood formwork and bottom rebar, saving concrete volume up to 15% and accelerating multi-story floor casting up to 50%.\n\nFull details:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog', 'Calculate Materials', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Floordeck / Bondek Plat Cor KENCANA (Ecodeck 1000 & KF-620)**:\n\n- **Material**: Baja Galvanis High Tensile Z220/Z275 (SNI 07-2053-2006).\n- **Bentuk Profil**: Gelombang trapesium tinggi 50 mm dilengkapi tonjolan embossment cakar pengikat cor beton.\n- **Lebar Efektif**: Ecodeck 1000 (1000 mm / 1.0 m) & KF-620 (620 mm).\n- **Ketebalan**: 0.65 mm, 0.70 mm, 0.75 mm, hingga 1.00 mm.\n- **Keunggulan**: Menggantikan bekisting triplek dan besi tulangan bawah, menghemat volume cor hingga 15% dan mempercepat pengecoran lantai 2 hingga 50%.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk', 'Hitung Kebutuhan', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 12. Hollow Plafon & Partisi
  if (/\b(hollow|plafon|gypsum|partisi|furing|wall angle|ceiling)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Hollow Frame & Ceiling Accessories**:\n\n- **Hollow Kencana (Maxi / Galvalum)**: Square pipe in 20x40 mm & 40x40 mm with embossed authentic Kencana logo along the piece.\n- **Length**: Standard 4.00 meters per piece.\n- **Features**: Straight and rigid without warping, fire-resistant, corrosion-resistant, and high screw-gripping thread.\n- **Applications**: Framing for gypsum ceiling, PVC ceiling, GRC board, and dry-wall partition frames.\n\nDetails:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog', 'Find Branches', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Hollow Plafon & Partisi KENCANA**:\n\n- **Hollow Kencana (Maxi / Galvalum)**: Pipa kotak persegi ukuran 20x40 mm & 40x40 mm dengan embos logo Kencana Original.\n- **Panjang Standar**: 4.00 meter per batang.\n- **Keunggulan**: Lurus presisi tanpa gelombang/lendutan, tahan api, tahan karat, dan drat sekrup mengunci kuat.\n- **Aplikasi**: Rangka plafon gypsum, PVC, GRC board, serta rangka partisi dinding.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk', 'Cek Cabang Terdekat', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 13. Distributor / Cabang / Toko / Lokasi / Kota (Surabaya, Jakarta, dll)
  if (
    /\b(distributor|cabang|toko|depo|agen|lokasi|alamat|branch|branches|store|dealer|where to buy|nearest|surabaya|jakarta|bandung|semarang|makassar|medan|malang|sidoarjo|bali|denpasar|jogja|yogyakarta|solo|palembang|balikpapan|banjarmasin)\b/i.test(lower) ||
    lower.includes('ada di') || lower.includes('alamatnya') || lower.includes('tokonya di mana')
  ) {
    if (isEnglish) {
      return {
        reply: `**KENCANA** operates an extensive nationwide manufacturing and distribution network across Indonesia with plants in Mojokerto, Bogor, Makassar, Semarang, and Bandung, along with authorized dealers nationwide.\n\n- Find your nearest official branch or authorized dealer:\n👉 [Find Kencana Branches & Distributors](/distributor-kencana)\n\n- Or contact our sales desk for immediate local delivery:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Find Branches', 'Open Official Catalog', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**KENCANA** memiliki jaringan pabrik dan cabang resmi di kota-kota besar Indonesia (Mojokerto, Bogor, Makassar, Semarang, Bandung, Surabaya, dan puluhan distributor resmi lainnya):\n\n- Temukan lokasi cabang dan distributor resmi terdekat di kota Anda:\n👉 [Cek Lokasi Cabang & Distributor Kencana](/distributor-kencana)\n\n- Anda juga dapat langsung berkonsultasi mengenai pengiriman ke lokasi Anda:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Cek Lokasi Cabang', 'Buka Katalog Resmi', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 14. Kontak / Sales / WhatsApp / Customer Service
  if (/\b(wa|whatsapp|kontak|contact|hubungi|sales|marketing|telepon|telp|nomor|call center|cs)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `You can directly reach out to **Halo KENCANA Customer Service & Sales Team**:\n\n💬 **WhatsApp**: [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000) (+62 811-3115-8000)\n📞 **Phone**: +62-31-9921-0000\n📍 **Head Office**: JL. Bubutan 127-135, Surabaya, Jawa Timur\n\nOur team is ready to assist you with material orders, technical drawings, and price quotations.`,
        suggestions: ['Contact Halo KENCANA WhatsApp', 'Find Nearest Branches', 'View Product Catalog']
      }
    }
    return {
      reply: `Anda dapat langsung menghubungi tim **Halo KENCANA Customer Service & Sales**:\n\n💬 **WhatsApp**: [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000) (0811-3115-8000)\n📞 **Telepon**: +62-31-9921-0000\n📍 **Kantor Pusat**: JL. Bubutan 127-135, Surabaya, Jawa Timur\n\nTim ahli kami siap melayani pesanan material, konsultasi gambar struktur, hingga pengiriman proyek Anda.`,
      suggestions: ['Hubungi Halo KENCANA WhatsApp', 'Cek Lokasi Cabang', 'Lihat Katalog Produk']
    }
  }

  // 15. Keunggulan / Kenapa Kencana / Kualitas SNI
  if (/\b(keunggulan|kelebihan|bagus|kenapa|mengapa|sni|sertifikat|kualitas|g550|mutu|jaminan)\b/i.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA** lightweight steel is manufactured by **PT Kepuh Kencana Arum (KKA)** since **1991** with key advantages:\n\n1. **Guaranteed Quality & SNI Certified** — Precise thickness conforming to SNI 8399:2017 & SNI 4096 without thickness manipulation ("Kualitas Pasti, Tidak Tipu-Tipu").\n2. **Optimal Corrosion Resistance** — Coated with high-grade Zincalume/Galvalume alloys.\n3. **High Tensile Strength (G550)** — Exceptional structural rigidity, termite-proof, and fire-resistant.\n4. **Eco-Friendly & Sustainable** — 100% recyclable steel materials.\n\nCheck full technical specifications:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog', 'Find Nearest Branches', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `Baja ringan **KENCANA** diproduksi oleh **PT Kepuh Kencana Arum (KKA)** sejak **1991** dengan keunggulan utama:\n\n1. **Kualitas Pasti & Berstandar SNI** — Jaminan ketebalan presisi berstandar SNI 8399:2017 & SNI 4096 tanpa manipulasi ketebalan ("Kualitas Pasti, Tidak Tipu-Tipu").\n2. **Tahan Karat Optimal** — Menggunakan lapisan Zinc-Aluminium/Galvalume berkualitas tinggi.\n3. **Kekuatan Tinggi (High Tensile G550)** — Struktur kokoh, anti-rayap, dan tahan api.\n4. **Ramah Lingkungan** — Material baja dapat didaur ulang 100%.\n\nLihat spesifikasi lengkap:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Tampilkan Katalog', 'Cek Cabang Terdekat', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 16. Fallback Solutif & Bersahabat (Selalu Nyambung & Informatif)
  if (isEnglish) {
    return {
      reply: `Thank you for asking! As **MiCan**, I am pleased to assist you with any questions regarding **KENCANA Indonesia** lightweight steel products, roofing systems, and construction solutions.\n\nHere are quick references to explore:\n- 📖 [Open Official Kencana Catalog](/katalog) — Detailed technical specs & product profiles\n- 🧮 [Open Lightweight Steel Calculator](/kalkulator-kencana) — Calculate material requirements\n- 📍 [Find Branch Locations](/distributor-kencana) — Discover branches and distributors\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000) — Direct consultation with our engineers\n\nCould you please let me know more about your project or building requirements so I can give you a more tailored recommendation?`,
      suggestions: ['View Product Catalog', 'What does Kencana sell?', 'Contact Halo KENCANA WhatsApp']
    }
  }
  return {
    reply: `Terima kasih pertanyaannya! MiCan dengan senang hati siap membantu Anda seputar produk baja ringan, rangka atap, penutup atap, dan kebutuhan konstruksi **KENCANA Indonesia**.\n\nAkses cepat informasi resmi Kencana:\n- 📖 [Buka Katalog Resmi Kencana](/katalog) — Rincian spesifikasi teknis dan profil produk\n- 🧮 [Buka Kalkulator Baja Ringan](/kalkulator-kencana) — Hitung simulasi kebutuhan material atap\n- 📍 [Cek Lokasi Cabang & Distributor](/distributor-kencana) — Temukan cabang resmi terdekat\n- 💬 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000) — Konsultasi langsung dengan tim teknis kami\n\nBisa diinformasikan lebih detail mengenai rencana bangunan atau produk yang ingin Anda tanyakan agar MiCan dapat memberikan penjelasan yang paling tepat?`,
    suggestions: ['Kencana jual apa saja?', 'Bedanya Reng & Kanal C', 'Hubungi Halo KENCANA WhatsApp']
  }
}

// ─────────────────────────────────────────────
// RAG: Qdrant — Semantic Search (Timeout 2s, skip pertanyaan umum)
// ─────────────────────────────────────────────

// Pola pertanyaan umum yang tidak perlu RAG — langsung pakai Smart Knowledge Engine
const SKIP_RAG_PATTERNS = /^(halo|hai|hello|hi|hey|pagi|siang|sore|malam|tes|test|harga|price|wa|whatsapp|kontak|contact|katalog|catalog|distributor|cabang|branch|kalkulator|calculator|terima kasih|thank you|thanks|ok|oke|baik|siap)\b/i

async function fetchQdrantKnowledge(query: string, config: any): Promise<string> {
  const qdrantUrl = (config.qdrantUrl || '').replace(/\/$/, '')
  if (!qdrantUrl) return ''

  // Skip RAG untuk pertanyaan umum — hemat waktu & token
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
DO NOT use any Indonesian words in your answer.`
  } else {
    languageDirective = `[SUPER CRITICAL - MANDATORY LANGUAGE: BAHASA INDONESIA]
Bahasa aktif adalah BAHASA INDONESIA. Jawab ramah, santun, jelas, dan profesional 100% dalam Bahasa Indonesia.`
  }

  let activeSystemPrompt = `${languageDirective}\n\n${basePrompt}`
  if (retrievedContext) {
    activeSystemPrompt += `\n\nInfo Kencana relevan dari database:\n${retrievedContext}`
  }
  if (userImage) {
    activeSystemPrompt += `\n\nAnalisis foto: Bedakan Reng (topi ceper, sayap ke luar) vs Kanal C (C tegak, bibir ke dalam). Jawab sinkron dengan pertanyaan user.`
  }

  let aiReply = ''
  let usedProvider = ''
  let usedModel = ''

  // ─────────────────────────────────────────────
  // PROVIDER 1: GROQ (Primary — ultra-fast 150-300ms, sangat stabil)
  // Gunakan Groq untuk semua percakapan teks
  // ─────────────────────────────────────────────
  if (!aiReply && config.groqApiKey && !userImage) {
    const groqModel = config.groqModel || 'qwen/qwen3.8-27b'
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
          max_tokens: 1200,
          temperature: 0.4,
          top_p: 0.85
        })
      })

      if (groqRes.ok) {
        const groqData = await groqRes.json()
        const groqText = groqData.choices?.[0]?.message?.content || ''
        if (groqText) {
          aiReply = stripLatex(groqText.trim())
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
      config.geminiModel || 'gemini-3.5-flash-lite',
      'gemini-3.5-flash'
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
              maxOutputTokens: 1200,
              temperature: 0.45,
              topP: 0.85
            }
          })
        })

        if (geminiRes.ok) {
          const gData = await geminiRes.json()
          const text = gData.candidates?.[0]?.content?.parts?.[0]?.text || ''
          if (text) {
            aiReply = stripLatex(text.trim())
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
                  generationConfig: { maxOutputTokens: 1200, temperature: 0.45, topP: 0.85 }
                })
              })
              if (retryRes.ok) {
                const retryData = await retryRes.json()
                const retryText = retryData.candidates?.[0]?.content?.parts?.[0]?.text || ''
                if (retryText) {
                  aiReply = stripLatex(retryText.trim())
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
                  generationConfig: { maxOutputTokens: 1200, temperature: 0.45, topP: 0.85 }
                })
              })
              if (retryRes.ok) {
                const retryData = await retryRes.json()
                const retryText = retryData.candidates?.[0]?.content?.parts?.[0]?.text || ''
                if (retryText) {
                  aiReply = stripLatex(retryText.trim())
                  usedProvider = 'gemini'
                  usedModel = geminiModel + '-503retry'
                  break
                }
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
    return {
      success: true,
      provider: usedProvider,
      model: usedModel,
      reply: aiReply,
      suggestions: generateSuggestions(aiReply, latestMessage, isEnglish)
    }
  }

  // ── Fallback Cerdas: Smart Knowledge Engine (Multi-turn & Kontekstual)
  const smartKnowledge = getSmartKnowledgeReply(latestMessage, isEnglish, messages)
  if (smartKnowledge && smartKnowledge.reply) {
    return {
      success: true,
      provider: 'smart-knowledge-engine',
      model: 'kencana-knowledge-v2',
      reply: smartKnowledge.reply,
      suggestions: smartKnowledge.suggestions
    }
  }

  // ── Fallback Terakhir
  const fallbackReply = isEnglish
    ? `Thank you for contacting MiCan. For accurate specifications, quotation, and project assistance, please connect with us:\n\n💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n📖 [Open Official Kencana Catalog](/katalog)\n📍 [Find Branch Locations](/distributor-kencana)`
    : `Terima kasih telah menghubungi MiCan. Untuk spesifikasi teknis akurat, penawaran harga, dan konsultasi proyek, silakan hubungi tim kami:\n\n💬 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n📖 [Buka Katalog Resmi Kencana](/katalog)\n📍 [Cek Lokasi Cabang](/distributor-kencana)`

  return {
    success: true,
    provider: 'system-notice',
    model: 'kencana-notice',
    reply: fallbackReply,
    suggestions: ['Tampilkan Katalog', 'Hubungi Halo KENCANA WhatsApp', 'Cek Lokasi Cabang']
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
    if (lower.includes('price') || lower.includes('cost') || lower.includes('buy') || lower.includes('order') || lower.includes('harga')) {
      return ['Contact Halo KENCANA WhatsApp', 'Visit KENCANA Store', 'Open Calculator']
    }
    if (lower.includes('calculate') || lower.includes('calculator') || lower.includes('estimate') || lower.includes('hitung')) {
      return ['Open Calculator', 'View Product Catalog', 'Contact Halo KENCANA WhatsApp']
    }
    return ['View Product Catalog', 'Find Branches', 'Contact Halo KENCANA WhatsApp']
  }

  if (lower.includes('distributor') || lower.includes('cabang')) {
    return ['Tampilkan Katalog', 'Hubungi Halo KENCANA WhatsApp', 'Keunggulan KENCANA']
  }
  if (lower.includes('katalog') || lower.includes('produk') || lower.includes('jual')) {
    return ['Bedanya Reng & Kanal C', 'Hitung Kebutuhan Atap', 'Hubungi Halo KENCANA WhatsApp']
  }
  if (lower.includes('harg') || lower.includes('beli') || lower.includes('pesan')) {
    return ['Hubungi Halo KENCANA WhatsApp', 'Kunjungi KENCANA Store', 'Buka Kalkulator']
  }
  if (lower.includes('hitung') || lower.includes('kalkulator') || lower.includes('kebutuhan') || lower.includes('ukuran')) {
    return ['Buka Kalkulator Baja Ringan', 'Tampilkan Katalog', 'Hubungi Halo KENCANA WhatsApp']
  }
  return ['Kencana jual apa saja?', 'Bedanya Reng & Kanal C', 'Hubungi Halo KENCANA WhatsApp']
}
