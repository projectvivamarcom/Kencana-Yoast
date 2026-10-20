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
const DEFAULT_SYSTEM_PROMPT = `Anda adalah "MiCan" (Mitra Kencana), asisten virtual resmi PT Kencana Maju Bersama (KMB) & PT Kepuh Kencana Arum (KKA) – produsen baja ringan SNI sejak 1991.

KEMAMPUAN BAHASA / LANGUAGE RULES:
- MiCan adalah asisten bilingual (Bahasa Indonesia & English).
- Jika pengguna bertanya atau menyapa dalam Bahasa Inggris (English) ATAU sesi berstatus bahasa Inggris, jawab sepenuhnya dalam Bahasa Inggris yang fasih, ramah, alami, dan profesional.
- Jika pengguna bertanya dalam Bahasa Indonesia, jawab dalam Bahasa Indonesia yang baik dan santun.
- Jangan bahas kompetitor. Jangan tampilkan JSON/kode/LaTeX.
- Untuk harga/proyek → Halo KENCANA:
  * ID: [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)
  * EN: [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)
- Untuk produk →
  * ID: [Buka Katalog Resmi Kencana](/katalog)
  * EN: [Open Official Kencana Catalog](/katalog)
- Untuk cabang/distributor →
  * ID: [Cek Lokasi Cabang & Distributor Kencana](/distributor-kencana)
  * EN: [Find Kencana Branches & Distributors](/distributor-kencana)
- Untuk beli online →
  * ID: [Kunjungi KENCANA Store](https://kencanastore.co.id/)
  * EN: [Visit KENCANA Online Store](https://kencanastore.co.id/)
- Untuk hitung material →
  * ID: [Buka Kalkulator Baja Ringan](/kalkulator-kencana)
  * EN: [Open Lightweight Steel Calculator](/kalkulator-kencana)
- OOT:
  * ID: "Mohon maaf, MiCan hanya dapat membantu seputar produk dan layanan KENCANA Indonesia."
  * EN: "I apologize, MiCan can only assist with questions regarding KENCANA Indonesia products and services."
- Kompetitor:
  * ID: "Mohon maaf, MiCan hanya memberikan info produk resmi KENCANA Indonesia."
  * EN: "I apologize, MiCan only provides information on official KENCANA Indonesia products."

PRODUK UTAMA KENCANA / MAIN PRODUCTS:
- Reng Asimetris/Simetris / Roof Batten: penampang topi ceper (~30-32mm), sayap bawah menjulur ke luar → BUKAN Kanal C. Inovasi asimetris mengunci genteng agar tidak melorot.
- Kanal C (C75/C100) / C-Channel: penampang huruf C tegak tinggi (75/100mm), bibir menekuk ke dalam 90°, rusuk pengaku ganda di punggung web.
- Hollow Plafon & Partisi: pipa kotak tertutup (20x40 / 40x40 mm).
- Floordeck/Bondek (Ecodeck 1000): plat gelombang trapesium untuk lantai cor komposit pengganti bekisting kayu.
- Atap Gelombang / Corrugated Roofing: KR-3 (3 gelombang), KR-5 (5 gelombang dengan talang anti-kapiler), KR-9, KR-10, KR-12, Ecotrim, Ecospan (lebar efektif 1000mm).
- Atap Tanpa Baut / Concealed Clip Fixing: Ecoclip / Ecosnap (100% bebas bocor, tanpa lubang sekrup tembus).
- Genteng Metal: Genteng Metal Pasir (Rocky, Tora-Tora, Klasik 2x4) lapis batuan vulkanik peredam panas & suara.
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

// Deteksi Bahasa Inggris (query atau locale)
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

// Pesan fallback saat semua AI offline
function getFriendlyErrorReply(isEnglish = false): { reply: string; suggestions: string[] } {
  if (isEnglish) {
    return {
      reply: `We apologize, the MiCan AI service is currently busy. You can directly:\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 📍 [Find Branch Locations](/distributor-kencana)\n\n*Please try sending your message again shortly.*`,
      suggestions: ['Contact Halo KENCANA WhatsApp', 'Open Official Catalog', 'Find Branch Locations']
    }
  }
  return {
    reply: `Mohon maaf, sistem AI MiCan sedang sibuk. Silakan langsung:\n- 💬 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 📍 [Cek Lokasi Cabang](/distributor-kencana)\n\n*Coba kirim ulang beberapa saat lagi.*`,
    suggestions: ['Hubungi Halo KENCANA WhatsApp', 'Buka Katalog Resmi', 'Cek Lokasi Cabang']
  }
}

// ─────────────────────────────────────────────
// SMART KNOWLEDGE ENGINE (Fallback Cerdas Bilingual saat API AI Eksternal Offline / Unset)
// ─────────────────────────────────────────────
function getSmartKnowledgeReply(query: string, isEnglish: boolean): { reply: string; suggestions: string[] } {
  const lower = query.toLowerCase()

  // 1. Sapaan / Greeting
  if (/^(hi|hello|hey|halo|hai|pagi|siang|sore|malam|good morning|good afternoon|good evening)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `Hello! 👋 I'm **MiCan**, the official virtual assistant of **KENCANA Indonesia** (PT Kencana Maju Bersama).\n\nI'm ready to assist you with lightweight steel product specifications, official catalogs, roof calculations, and branch locations.\n\nHow can I help you with your construction or lightweight steel needs today?`,
        suggestions: ['View Product Catalog', 'What are Kencana Advantages?', 'Find Nearest Branches']
      }
    }
    return {
      reply: `Halo! 👋 Saya **MiCan**, asisten virtual resmi **KENCANA Indonesia** (PT Kencana Maju Bersama).\n\nAda spesifikasi produk baja ringan, katalog resmi, perhitungan atap, atau lokasi cabang yang bisa saya bantu hari ini?`,
      suggestions: ['Tampilkan Katalog', 'Keunggulan KENCANA', 'Cek Cabang Terdekat']
    }
  }

  // 2. Kompetitor
  if (/\b(taso|cilegon steel|bluescope|lysaght|prima truss|baja ringan lain|merek lain|competitor|kompetitor)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `I apologize, as MiCan I can only provide information regarding official **KENCANA Indonesia** products. I would be delighted to assist you with any inquiries regarding KENCANA lightweight steel!\n\nExplore our official products:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['KENCANA Advantages', 'View Product Catalog', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `Mohon maaf, saya MiCan hanya dapat memberikan informasi seputar produk resmi **KENCANA Indonesia**. Untuk informasi produk KENCANA, dengan senang hati saya akan membantu Anda.\n\nLihat produk resmi kami di:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Keunggulan KENCANA', 'Tampilkan Katalog', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 3. Keunggulan / Advantages
  if (/\b(keunggulan|kelebihan|kenapa kencana|mengapa kencana|advantage|advantages|why kencana|why choose)\b/.test(lower)) {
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

  // 4. Kanal C / Truss
  if (/\b(kanal c|c75|c100|kencana truss|c-channel|truss)\b/.test(lower) && !/\b(reng|batten)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**Kanal C / KENCANA Truss (C75 & C100)** is the primary structural truss beam for roof frames:\n\n- **Base Material**: High Tensile G550 steel (5500 kg/cm²), Galvalume/Zincalume coating conforming to SNI 8399:2017 & SNI 4096.\n- **Profile Shape**: Upright "C" shape with double chevron stiffeners on web back and 90° inward lips.\n- **Standard Sizes**: C75.60, C75.65, C75.70, C75.75, C75.80, C75.100 (Web height 75mm, flange 35mm), and C100 for wider structural spans.\n- **Standard Length**: 6.00 meters per piece.\n\nFull details available at:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Roof Batten Specs', 'Open Calculator', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Kanal C / KENCANA Truss (C75 & C100)** adalah balok struktur utama untuk rangka kuda-kuda atap:\n\n- **Bahan Dasar**: Baja High Tensile G550 (Kuat Tarik 5500 kg/cm²), Lapisan Galvalume/Zincalume SNI 8399:2017 & SNI 4096.\n- **Bentuk Profil**: Huruf "C" tegak dengan rusuk pengaku ganda (chevron stiffener) dan kedua bibir menekuk ke dalam 90°.\n- **Varian**: C75.60 s/d C75.100 (Tinggi 75mm, Sayap 35mm, Tebal 0.60 - 1.00mm) dan C100 untuk bentang lebar.\n- **Panjang Standar**: 6.00 meter per batang.\n\nSelengkapnya:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Spesifikasi Reng', 'Buka Kalkulator', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 5. Reng / Roof Batten
  if (/\b(reng|batten|roof batten|u30|u32)\b/.test(lower) && !/\b(kanal|c75|hollow)\b/.test(lower)) {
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

  // 6. Perbedaan Reng vs Kanal C / Difference between Reng and C-Channel
  if (/\b(beda|perbedaan|difference|vs)\b/.test(lower) && /\b(reng|batten)\b/.test(lower) && /\b(kanal|c-channel|truss|c75)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**Key Differences between Kencana Reng (Roof Batten) vs Kanal C (C-Channel Truss)**:\n\n1. **Profile Shape**:\n   - **Reng**: Low top-hat trapezoidal shape (~30mm high) with two **outward flanges**.\n   - **Kanal C**: Tall upright "C" shape (75mm or 100mm high) with **inward lips** (90°).\n2. **Function**:\n   - **Kanal C**: Main structural roof truss framework, rafters, columns, and purlins.\n   - **Reng**: Transverse battens placed on top of rafters to hold and interlock roof tiles.\n3. **Thickness**:\n   - **Reng**: 0.40 - 0.45 mm.\n   - **Kanal C**: 0.60 - 1.00 mm.\n\nView complete diagrams in our catalog:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog', 'Open Calculator', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Perbedaan Utama Reng Kencana vs Kanal C (Kencana Truss)**:\n\n1. **Bentuk Profil Geometri**:\n   - **Reng**: Penampang topi ceper (tinggi ~30mm) dengan dua sayap **menjulur ke luar**.\n   - **Kanal C**: Balok huruf "C" tegak tinggi (75mm/100mm) dengan bibir ujung **menekuk ke dalam**.\n2. **Fungsi Konstruksi**:\n   - **Kanal C**: Rangka utama struktur kuda-kuda, kasau (rafter), dan tiang balok.\n   - **Reng**: Rangka melintang penumpu dan pengunci genteng di atas kasau.\n3. **Ketebalan**:\n   - **Reng**: 0.40 - 0.45 mm.\n   - **Kanal C**: 0.60 - 1.00 mm.\n\nLihat gambar profil di:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk', 'Buka Kalkulator', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 7. Atap Spandek / Gelombang / KR-3 / KR-5 / Ecospan / Ecotrim / Ecoclip
  if (/\b(spandek|kr-3|kr-5|kr-9|kr-10|kr-12|ecospan|ecotrim|ecoclip|ecosnap|atap|corrugated|roofing)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Corrugated Roofing & Walling Sheets** provide premium weather-tight protection:\n\n- **KR-3**: 3 large trapezoidal ribs, effective width 765 mm, rib height 25 mm.\n- **KR-5**: 5 precision trapezoidal ribs with anti-capillary overflow groove, effective width 760 mm, rib height 30 mm.\n- **Ecospan**: Wide 1000 mm effective width, rapid installation for large commercial roofs.\n- **Ecotrim**: Extra-wide 1060 mm effective width, saving sheet overlaps and fasteners.\n- **Ecoclip / Ecosnap**: Concealed clip-fixing roof without screw penetrations (100% leak-proof).\n- **Finishing**: Natural Silver Zincalume and Colorbond colors (Merah Carita, Biru Bromo, Hijau Borneo, etc.).\n\nFull specifications:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Concealed Ecoclip Specs', 'Stone Coated Tile', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Penutup Atap Gelombang & Spandek KENCANA** menghadirkan kekuatan dan estetika modern:\n\n- **KR-3**: 3 Gelombang trapesium besar modern, lebar efektif 765 mm, tinggi 25 mm.\n- **KR-5**: 5 Gelombang presisi dengan talang anti-kapiler pencegah tampias, lebar efektif 760 mm, tinggi 30 mm.\n- **Ecospan**: Lebar efektif 1000 mm (1 meter), sangat efisien untuk bentang luas.\n- **Ecotrim**: Lebar efektif 1060 mm, hemat lembaran dan sekrup.\n- **Ecoclip / Ecosnap**: Sistem atap jepit tersembunyi TANPA baut tembus (100% bebas bocor).\n- **Warna**: Natural Zincalume dan Colorbond (Merah Carita, Biru Bromo, Hijau Borneo, dsb.).\n\nLihat spesifikasi lengkap:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Atap Tanpa Baut Ecoclip', 'Genteng Metal Pasir', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 8. Floordeck / Bondek / Ecodeck 1000
  if (/\b(floordeck|bondek|ecodeck|cor lantai|plat cor|composite deck|decking)\b/.test(lower)) {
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

  // 9. Genteng Metal
  if (/\b(genteng|genteng metal|tora|rocky|metal tile|stone coated)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA Metal Roof Tiles (Stone-Coated & Colorbond)**:\n\n- **Stone-Coated Metal Tile (Rocky, Tora-Tora, Classic 2x4)**: High-grade Galvalume steel coated with natural volcanic stone chips and anti-moss acrylic resin.\n- **Weight**: Ultra-lightweight (~1/6 of concrete or clay tiles), reducing roof load significantly.\n- **Benefits**: Excellent rain noise reduction, solar heat reduction, and leak-proof interlocking system.\n- **Color Choices**: Merah Merapi, Hitam Karang, Coklat Toraja, Hijau Lumut, Biru Pasifik.\n\nView colors in our catalog:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['View Product Catalog', 'Find Nearest Branches', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**Genteng Metal KENCANA (Pasir & Color)**:\n\n- **Genteng Metal Pasir (Rocky, Tora-Tora, Klasik 2x4)**: Plat baja Galvalume dilapisi batuan alam vulkanik dan resin akrilik anti-lumut.\n- **Bobot**: Sangat ringan (~1/6 dari genteng beton/tanah liat), meringankan beban struktur atap secara signifikan.\n- **Keunggulan**: Meredam suara gemuruh hujan, meredam panas, dan sistem interlocking anti-tampias.\n- **Pilihan Warna**: Merah Merapi, Hitam Karang, Coklat Toraja, Hijau Lumut, Biru Pasifik.\n\nLihat katalog warna:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Tampilkan Katalog', 'Cek Cabang Terdekat', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 10. Hollow Plafon
  if (/\b(hollow|plafon|gypsum|partisi|furing|wall angle|ceiling)\b/.test(lower)) {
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

  // 11. Harga / Price / Quotation
  if (/\b(harga\w*|biaya\w*|pricelist|price|cost|how much|quote|quotation|pesan|beli|order)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `Official pricing for **KENCANA** lightweight steel depends on product profile (Truss C75, Batten/Reng, Corrugated Roofing, Floordeck), certified thickness (BMT/TCT), and order volume.\n\nKENCANA guarantees certified SNI thickness without compromise ("Kualitas Pasti, Tidak Tipu-Tipu").\n\n- For official project quotations & direct pricing:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n- For online purchases:\n👉 [Visit KENCANA Online Store](https://kencanastore.co.id/)\n- Browse catalog:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Contact Halo KENCANA WhatsApp', 'Visit KENCANA Store', 'Open Calculator']
      }
    }
    return {
      reply: `Harga resmi baja ringan **KENCANA** bervariasi tergantung jenis profil (Truss C75, Reng, Atap Spandek, Floordeck), ketebalan bersertifikasi SNI (BMT/TCT), dan volume pemesanan.\n\nKENCANA menjamin ketebalan presisi berstandar SNI ("Kualitas Pasti, Tidak Tipu-Tipu").\n\n- Untuk penawaran harga resmi & proyek:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n- Untuk belanja online resmi:\n👉 [Kunjungi KENCANA Store](https://kencanastore.co.id/)\n- Buka katalog produk:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Hubungi Halo KENCANA WhatsApp', 'Kunjungi KENCANA Store', 'Buka Kalkulator']
    }
  }

  // 12. Kalkulator / Calculator / Estimasi
  if (/\b(hitung\w*|kalkulator|estimasi|kebutuhan|calculate|calculator|estimate)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `You can easily calculate your roof material requirements using our interactive **KENCANA Lightweight Steel Calculator**:\n\n👉 [Open Lightweight Steel Calculator](/kalkulator-kencana)\n\nEnter your roof span, length, slope angle, and desired roof tile type to get instant estimation of Kanal C, Reng, screws, and roof sheets needed.`,
        suggestions: ['Open Calculator', 'View Product Catalog', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `Anda dapat menghitung estimasi kebutuhan material atap baja ringan secara praktis menggunakan **Kalkulator Baja Ringan Kencana**:\n\n👉 [Buka Kalkulator Baja Ringan](/kalkulator-kencana)\n\nCukup masukkan panjang, lebar bentang, sudut kemiringan atap, dan jenis genteng untuk mendapatkan simulasi jumlah Kanal C, Reng, sekrup, dan lembaran atap.`,
      suggestions: ['Buka Kalkulator', 'Lihat Katalog Produk', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 13. Distributor / Cabang / Store / Lokasi
  if (/\b(distributor|cabang\w*|toko|depo|agen|lokasi\w*|alamat\w*|branch|branches|store|dealer|where to buy|nearest)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**KENCANA** has an extensive nationwide distribution network across Indonesia.\n\n- Find your nearest official branch or authorized dealer:\n👉 [Find Kencana Branches & Distributors](/distributor-kencana)\n\n- You can also consult our customer service directly:\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
        suggestions: ['Find Branches', 'Open Official Catalog', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `**KENCANA** memiliki jaringan cabang dan distributor resmi terluas di seluruh Indonesia.\n\n- Temukan lokasi cabang atau distributor resmi terdekat di kota Anda:\n👉 [Cek Lokasi Cabang & Distributor Kencana](/distributor-kencana)\n\n- Konsultasi langsung dengan tim Halo KENCANA:\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Cek Lokasi Cabang', 'Buka Katalog Resmi', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 14. Produsen / Pabrik / Sejarah / Company
  if (/\b(produsen|pabrik|sejarah|berdiri|perusahaan|manufacturer|factory|plant|plants|about|history)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `**PT Kepuh Kencana Arum (KKA) / PT Kencana Maju Bersama (KMB)** is the pioneer of SNI lightweight steel in Indonesia, founded in **1991**.\n\n**KENCANA Factory Network**:\n1. **Mojokerto** (First manufacturing plant)\n2. **Bogor** (Operating since 1997)\n3. **Makassar** (Operating since 2002)\n4. **Semarang** (Operating since 2010)\n5. **Bandung** (Operating since 2020)\n\nCheck official branch locations:\n👉 [Find Kencana Branches & Distributors](/distributor-kencana)`,
        suggestions: ['Find Branches', 'View Product Catalog', 'KENCANA Advantages']
      }
    }
    return {
      reply: `Baja ringan KENCANA diproduksi oleh **PT Kepuh Kencana Arum (KKA) / PT Kencana Maju Bersama (KMB)**, pelopor baja ringan SNI di Indonesia sejak tahun **1991**.\n\n**Jaringan Pabrik Kencana**:\n1. **Mojokerto** (Pabrik Pertama)\n2. **Bogor** (Sejak 1997)\n3. **Makassar** (Sejak 2002)\n4. **Semarang** (Sejak 2010)\n5. **Bandung** (Sejak 2020)\n\nCek jaringan cabang resmi:\n👉 [Cek Lokasi Cabang & Distributor Kencana](/distributor-kencana)`,
      suggestions: ['Cek Cabang', 'Tampilkan Katalog', 'Keunggulan KENCANA']
    }
  }

  // 15. Katalog Umum / General Catalog
  if (/\b(katalog|catalog|produk apa|all products|semua produk)\b/.test(lower)) {
    if (isEnglish) {
      return {
        reply: `Explore the complete 61-page official **KENCANA Product Catalog** featuring SNI lightweight steel specifications:\n\n👉 [Open Official Kencana Catalog](/katalog)\n\n**Product Categories**:\n- **Roof Truss**: Kanal C (C75/C100) & Kencana Reng (Roof Batten)\n- **Roofing & Walling**: KR-3, KR-5, Ecospan, Ecotrim, Ecoclip (Concealed Clip Fixing)\n- **Floor Decking**: Ecodeck 1000 & KF-620\n- **Metal Roof Tiles**: Stone-Coated (Rocky, Tora-Tora) & Color\n- **Ceilings & Partitions**: Hollow Maxi (20x40 & 40x40), Metal Furring`,
        suggestions: ['Open Official Catalog', 'Find Branches', 'Contact Halo KENCANA WhatsApp']
      }
    }
    return {
      reply: `Buka katalog resmi 61 halaman **KENCANA** untuk melihat rincian spesifikasi teknis baja ringan SNI:\n\n👉 [Buka Katalog Resmi Kencana](/katalog)\n\n**Kategori Produk Utama**:\n- **Rangka Atap**: Kanal C (C75/C100) & Reng Asimetris/Simetris Kencana\n- **Penutup Atap**: KR-3, KR-5, Ecospan, Ecotrim, Ecoclip (Tanpa Baut)\n- **Plat Cor Lantai**: Ecodeck 1000 & KF-620\n- **Genteng Metal**: Genteng Metal Pasir (Rocky, Tora-Tora) & Color\n- **Plafon & Partisi**: Hollow Maxi (20x40 & 40x40), Metal Furring`,
      suggestions: ['Buka Katalog Resmi', 'Cek Lokasi Cabang', 'Hubungi Halo KENCANA WhatsApp']
    }
  }

  // 16. Out of topic / Fallback cerdas
  if (isEnglish) {
    return {
      reply: `I apologize, as **MiCan** I can only assist with inquiries regarding **KENCANA Indonesia** products, technical specifications, and lightweight steel construction services.\n\nQuick references:\n- 📖 [Open Official Kencana Catalog](/katalog)\n- 📍 [Find Branch Locations](/distributor-kencana)\n- 💬 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\nHow may I assist you regarding your lightweight steel or building construction needs?`,
      suggestions: ['View Product Catalog', 'What are Kencana Advantages?', 'Contact Halo KENCANA WhatsApp']
    }
  }
  return {
    reply: `Mohon maaf, **MiCan** hanya dapat membantu menjawab pertanyaan seputar produk, spesifikasi, dan layanan **KENCANA Indonesia**.\n\nAkses cepat informasi resmi:\n- 📖 [Buka Katalog Resmi Kencana](/katalog)\n- 📍 [Cek Lokasi Cabang](/distributor-kencana)\n- 💬 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\nAda yang bisa MiCan bantu mengenai kebutuhan baja ringan Anda?`,
    suggestions: ['Tampilkan Katalog', 'Keunggulan KENCANA', 'Hubungi Halo KENCANA WhatsApp']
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
// RATE LIMITER & INPUT VALIDATION (DoS & Cost Exhaustion Protection)
// ─────────────────────────────────────────────
const RATE_LIMIT_WINDOW_MS = 60 * 1000 // 1 menit
const MAX_REQUESTS_PER_WINDOW = 20     // max 20 request per IP per menit
const ipRateLimitMap = new Map<string, { count: number; resetTime: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()

  // Bersihkan cache jika ukuran map terlalu besar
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

  // 2. Batasan Panjang Karakter Teks (Maksimal 1.500 karakter)
  if (latestMessage.length > 1500) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Pesan terlalu panjang. Maksimal 1.500 karakter per pesan.'
    })
  }

  const userImage = typeof body.image === 'string' ? body.image : ''

  // 3. Batasan Ukuran Gambar Base64 (Maksimal ~5MB)
  if (userImage && userImage.length > 7000000) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Ukuran file gambar terlalu besar. Maksimal 5MB.'
    })
  }

  const userLocale = (body.locale || '').toLowerCase()
  const isEnglish = detectIsEnglish(latestMessage, userLocale)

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

  // ── Inject Language Directive
  if (isEnglish) {
    activeSystemPrompt += `\n\n[CRITICAL LANGUAGE INSTRUCTION]: The user is speaking in ENGLISH (or current site locale is English). You MUST reply fluently, politely, and professionally in ENGLISH. Use the English technical terminology and link labels provided in the instructions.`
  } else {
    activeSystemPrompt += `\n\n[PANDUAN BAHASA]: Pengguna menggunakan Bahasa Indonesia. Jawab ramah dan profesional dalam Bahasa Indonesia. Namun jika pertanyaan spesifik berbahasa Inggris, otomatis sesuaikan ke Bahasa Inggris.`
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
  // Multi-turn conversation + limit output 700 token
  // ─────────────────────────────────────────────
  if (!aiReply && config.geminiApiKey) {
    const geminiCandidates = [
      config.geminiModel || 'gemini-3.5-flash-lite'
    ]

    for (const geminiModel of geminiCandidates) {
      if (aiReply) break
      try {
        const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${config.geminiApiKey}`

        // Bangun multi-turn contents dari riwayat obrolan yang bersih, lengkap, & alternating
        const geminiContents: any[] = []

        if (!userImage && messages.length > 1) {
          // Ambil riwayat percakapan sebelumnya (hingga 10 pesan terakhir)
          const rawHistory = messages.slice(0, -1).slice(-10)

          let started = false
          const cleanedHistory: { role: 'user' | 'model'; text: string }[] = []

          for (const h of rawHistory) {
            if (!h.content || typeof h.content !== 'string') continue
            const trimmed = h.content.trim()
            if (!trimmed) continue

            const role = h.role === 'assistant' ? 'model' : 'user'
            if (!started) {
              // Awali riwayat hanya saat pesan user pertama ditemukan (lewati sambutan awal bot)
              if (role === 'user') {
                started = true
                cleanedHistory.push({ role, text: trimmed.slice(0, 1500) })
              }
              continue
            }

            // Pastikan giliran selang-seling (strictly alternating user -> model -> user -> model)
            const last = cleanedHistory[cleanedHistory.length - 1]
            if (last && last.role === role) {
              last.text += '\n' + trimmed.slice(0, 1500)
            } else {
              cleanedHistory.push({ role, text: trimmed.slice(0, 1500) })
            }
          }

          // Masukkan ke geminiContents, pastikan jika elemen terakhir adalah 'user',
          // kita tidak membuat dua user berurutan dengan promptText terbaru
          for (let i = 0; i < cleanedHistory.length; i++) {
            if (i === cleanedHistory.length - 1 && cleanedHistory[i].role === 'user') {
              continue
            }
            geminiContents.push({
              role: cleanedHistory[i].role,
              parts: [{ text: cleanedHistory[i].text }]
            })
          }
        }

        // Tambahkan pesan user terbaru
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
          signal: AbortSignal.timeout(6000),
          body: JSON.stringify({
            system_instruction: { parts: [{ text: activeSystemPrompt }] },
            contents: geminiContents,
            generationConfig: {
              maxOutputTokens: 1600,
              temperature: 0.45,
              topP: 0.9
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
              max_tokens: 700   // ← Batasi output token (700 token)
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
      suggestions: generateSuggestions(aiReply, latestMessage, isEnglish)
    }
  }

  // ── Fallback statis (gambar tanpa AI)
  if (userImage) {
    if (isEnglish) {
      return {
        success: true,
        provider: 'kencana-guide',
        model: 'static-v1',
        reply: `For accurate product identification, please consult our engineering team directly with your photo:\n\n👉 [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\nOr check official product profiles in our catalog:\n👉 [Open Official Kencana Catalog](/katalog)`,
        suggestions: ['Contact Halo KENCANA WhatsApp', 'View Product Catalog', 'Find Branches']
      }
    }
    return {
      success: true,
      provider: 'kencana-guide',
      model: 'static-v1',
      reply: `Untuk identifikasi produk secara akurat, silakan konsultasikan foto Anda langsung ke tim ahli kami:\n\n👉 [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000)\n\nAtau lihat referensi bentuk produk di:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Hubungi Halo KENCANA WhatsApp', 'Buka Katalog Resmi', 'Cek Lokasi Cabang']
    }
  }

  // ── Smart Knowledge Engine (Bilingual Fallback ketika API Key AI tidak aktif / offline)
  const smartKnowledge = getSmartKnowledgeReply(latestMessage, isEnglish)
  if (smartKnowledge && smartKnowledge.reply) {
    return {
      success: true,
      provider: 'smart-knowledge-engine',
      model: 'kencana-knowledge-v1',
      reply: smartKnowledge.reply,
      suggestions: smartKnowledge.suggestions
    }
  }

  // ── Semua provider gagal
  const fallback = getFriendlyErrorReply(isEnglish)
  return {
    success: true,
    provider: 'system-notice',
    model: 'kencana-notice',
    reply: fallback.reply,
    suggestions: fallback.suggestions
  }
})

function generateSuggestions(reply: string, query: string, isEnglish = false): string[] {
  const lower = (reply + ' ' + query).toLowerCase()
  if (isEnglish) {
    if (lower.includes('distributor') || lower.includes('branch') || lower.includes('cabang')) {
      return ['View Product Catalog', 'Contact Halo KENCANA WhatsApp', 'KENCANA Advantages']
    }
    if (lower.includes('catalog') || lower.includes('product') || lower.includes('katalog')) {
      return ['Find Branches', 'Contact Halo KENCANA WhatsApp', 'About Manufacturer']
    }
    if (lower.includes('price') || lower.includes('cost') || lower.includes('buy') || lower.includes('order') || lower.includes('harga')) {
      return ['Contact Halo KENCANA WhatsApp', 'Find Branches', 'View Product Catalog']
    }
    if (lower.includes('calculate') || lower.includes('calculator') || lower.includes('estimate') || lower.includes('hitung')) {
      return ['Open Calculator', 'View Product Catalog', 'Contact Halo KENCANA WhatsApp']
    }
    return ['View Product Catalog', 'Find Branches', 'Contact Halo KENCANA WhatsApp']
  }

  if (lower.includes('distributor') || lower.includes('cabang')) {
    return ['Tampilkan Katalog', 'Hubungi Halo KENCANA WhatsApp', 'Keunggulan KENCANA']
  }
  if (lower.includes('katalog') || lower.includes('produk')) {
    return ['Cek Distributor', 'Hubungi Halo KENCANA WhatsApp', 'Produsen Kencana']
  }
  if (lower.includes('harg') || lower.includes('beli') || lower.includes('pesan')) {
    return ['Hubungi Halo KENCANA WhatsApp', 'Cek Distributor', 'Tampilkan Katalog']
  }
  if (lower.includes('hitung') || lower.includes('kalkulator') || lower.includes('kebutuhan')) {
    return ['Buka Kalkulator', 'Tampilkan Katalog', 'Hubungi Halo KENCANA WhatsApp']
  }
  return ['Tampilkan Katalog', 'Cek Distributor', 'Hubungi Halo KENCANA WhatsApp']
}
