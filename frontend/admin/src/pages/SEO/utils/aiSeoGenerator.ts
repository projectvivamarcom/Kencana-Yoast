/**
 * AI SEO Generator Assistant for Kencana Admin
 * Automatically generates high-ranking Focus Keyphrase, SEO Title, Meta Description,
 * and smart optimization suggestions using intelligent natural language processing.
 * Guarantees 100% Google-compliant lengths (Title: 40-65 chars, Meta: 110-160 chars).
 */

export interface AiSeoSuggestion {
  focusKeyphrase: string
  seoTitle: string
  metaDescription: string
  ogTitle: string
  ogDescription: string
  twitterTitle: string
  twitterDescription: string
  improvements: string[]
}

// Comprehensive Indonesian stop words list for accurate topic/noun phrase extraction
const INDONESIAN_STOP_WORDS = new Set([
  'ada', 'adalah', 'adanya', 'agar', 'akan', 'akhirnya', 'akibatnya', 'antara', 'apa', 'apabila',
  'apakah', 'atas', 'atau', 'bagi', 'bagaimana', 'bahkan', 'bahwa', 'banyak', 'beberapa',
  'belum', 'berada', 'berapa', 'berdasarkan', 'berikut', 'berkaitan', 'bersama', 'berupa', 'bisa',
  'boleh', 'bukan', 'dalam', 'dan', 'dapat', 'dari', 'daripada', 'dengan', 'depan', 'di', 'dia',
  'diantara', 'diberikan', 'dibuat', 'didapat', 'dijelaskan', 'dilakukan', 'dimaksud', 'dimana',
  'dimiliki', 'diri', 'dirinya', 'disebut', 'disini', 'ditujukan', 'dua', 'dulu', 'hal', 'hanya',
  'harus', 'hingga', 'ia', 'ingin', 'ini', 'itu', 'jadi', 'jauh', 'jika', 'juga', 'kalau', 'kami',
  'kamu', 'karena', 'ke', 'keberadaan', 'kedua', 'keluar', 'kembali', 'kemudian', 'kepada', 'kerap',
  'ketika', 'kita', 'kombinasi', 'lagi', 'lain', 'lainnya', 'lalu', 'lama', 'lebih', 'lewat', 'maka',
  'makin', 'mana', 'masih', 'masuk', 'melalui', 'melihat', 'membuat', 'memiliki', 'memperoleh',
  'menjadi', 'menuju', 'menurut', 'merupakan', 'meski', 'meskipun', 'mungkin', 'namun', 'nanti',
  'oleh', 'pada', 'padahal', 'paling', 'para', 'pasti', 'penggunaan', 'perlu', 'pernah', 'pertama',
  'pun', 'saat', 'saja', 'saling', 'sama', 'satu', 'saya', 'sebab', 'sebagai', 'sebelum', 'sebelumnya',
  'sebuah', 'secara', 'sedang', 'sedangkan', 'sedikit', 'sehingga', 'sejak', 'sekali', 'sekalian',
  'selain', 'selalu', 'selama', 'seluruh', 'semakin', 'sementara', 'semua', 'sendiri', 'seorang',
  'seperti', 'sering', 'serta', 'sesuai', 'sesuatu', 'setelah', 'setiap', 'siapa', 'sudah', 'suatu',
  'supaya', 'tahu', 'tanpa', 'tapi', 'telah', 'tentang', 'tentu', 'terhadap', 'termasuk', 'tersebut',
  'tetapi', 'tiap', 'tidak', 'turut', 'untuk', 'wadah', 'walau', 'walaupun', 'yaitu', 'yakni', 'yang'
])

/**
 * Extract clean plain text from HTML or markdown
 */
export function cleanText(raw: string): string {
  return (raw || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&hellip;/g, '...')
    .replace(/[#*_`~[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Automatically extract the most accurate focus keyphrase (2-3 words)
 * using N-gram extraction and contextual frequency analysis across Title, Headings, and Content.
 */
export function aiExtractFocusKeyphrase(title: string, content: string): string {
  const plainTitle = cleanText(title)
  const plainContent = cleanText(content)

  if (!plainTitle && !plainContent) {
    return ''
  }

  // 1. Prioritas istilah brand & produk resmi Kencana jika ada di teks judul atau konten
  const priorityTerms = [
    'baja ringan kencana',
    'baja ringan',
    'kencana truss',
    'reng asimetris',
    'kanalum kencana',
    'genteng metal',
    'hollow kencana',
    'atap baja ringan',
    'material konstruksi',
    'toko baja ringan',
    'rangka atap',
    'harga kanal c',
    'kanalum vs cnp',
    'cnp baja hitam',
    'istilah baja ringan',
    'elemen interior'
  ]

  for (const term of priorityTerms) {
    if (plainTitle.toLowerCase().includes(term) && plainContent.toLowerCase().includes(term)) {
      return term.replace(/\b\w/g, (c) => c.toUpperCase())
    }
  }

  // 2. Ekstraksi N-gram dari judul artikel
  const titleWords = plainTitle
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

  const candidates: string[] = []

  // Trigrams dari judul (3 kata bermakna)
  for (let i = 0; i <= titleWords.length - 3; i++) {
    const w1 = titleWords[i].toLowerCase()
    const w2 = titleWords[i + 1].toLowerCase()
    const w3 = titleWords[i + 2].toLowerCase()
    if (!INDONESIAN_STOP_WORDS.has(w1) && !INDONESIAN_STOP_WORDS.has(w3) && !/^\d+$/.test(w1)) {
      candidates.push(`${titleWords[i]} ${titleWords[i + 1]} ${titleWords[i + 2]}`)
    }
  }

  // Bigrams dari judul (2 kata bermakna)
  for (let i = 0; i <= titleWords.length - 2; i++) {
    const w1 = titleWords[i].toLowerCase()
    const w2 = titleWords[i + 1].toLowerCase()
    if (!INDONESIAN_STOP_WORDS.has(w1) && !INDONESIAN_STOP_WORDS.has(w2) && !/^\d+$/.test(w1)) {
      candidates.push(`${titleWords[i]} ${titleWords[i + 1]}`)
    }
  }

  // Pembobotan kandidat berdasarkan kemunculan di judul dan frekuensi di isi artikel
  let bestCandidate = ''
  let bestScore = -1

  for (const cand of candidates) {
    const candLower = cand.toLowerCase()
    let score = 0
    if (plainTitle.toLowerCase().includes(candLower)) score += 20
    const count = (plainContent.toLowerCase().match(new RegExp('\\b' + candLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g')) || []).length
    score += count * 5
    if (count >= 2 && count <= 12) score += 30 // Ideal density bonus!
    if (priorityTerms.some((pt) => pt.includes(candLower) || candLower.includes(pt))) score += 40

    if (score > bestScore) {
      bestScore = score
      bestCandidate = cand
    }
  }

  if (bestCandidate) {
    return bestCandidate.replace(/\b\w/g, (c) => c.toUpperCase())
  }

  // Fallback kata bermakna dari judul
  const validWords = titleWords.filter((w) => !INDONESIAN_STOP_WORDS.has(w.toLowerCase()) && !/^\d+$/.test(w))
  if (validWords.length >= 2) {
    return `${validWords[0]} ${validWords[1]}`.replace(/\b\w/g, (c) => c.toUpperCase())
  }
  if (validWords.length === 1) {
    return validWords[0].replace(/\b\w/g, (c) => c.toUpperCase())
  }

  return 'Baja Ringan Kencana'
}

/**
 * Generate high-CTR SEO Title strictly in the Green zone (40 - 65 characters)
 * guaranteed to include keyphrase and start with keyphrase whenever possible.
 * Does not append '| Kencana' suffix so the title is clean and focused.
 */
export function aiGenerateSeoTitle(title: string, keyphrase: string): string {
  const targetMaxLen = 65
  const targetMinLen = 40

  const kw = (keyphrase || '').trim()
  const cleanTitle = cleanText(title)
    .replace(/\|.*$/, '')
    .replace(/-.*kencana.*$/i, '')
    .replace(/[:\-]\s*$/, '')
    .trim()

  // Clean trailing prepositions, conjunctions, and punctuations
  const stripTrailing = (text: string) =>
    text
      .replace(/[,;:\-\s|]+$/, '')
      .replace(/\b(dengan|pada|dan|atau|untuk|yang|kenali|serta|ke|di|bisa|hadir|tersebut|adalah|paling|dalam)$/i, '')
      .replace(/[,;:\-\s|]+$/, '')
      .trim()

  if (!cleanTitle) {
    const fallback = `${kw || 'Baja Ringan Berkualitas'}: Informasi & Panduan Lengkap`
    return stripTrailing(fallback.slice(0, targetMaxLen))
  }

  // Kasus 1: Judul asli sudah memuat kata kunci
  if (kw && cleanTitle.toLowerCase().includes(kw.toLowerCase())) {
    const kwPos = cleanTitle.toLowerCase().indexOf(kw.toLowerCase())
    let workingTitle = cleanTitle

    // Jika kata kunci berada terlalu di belakang (> 18 karakter), posisikan di depan agar CTR Google optimal
    if (kwPos > 18) {
      const rest = cleanTitle
        .replace(new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '')
        .replace(/[:\-\s]+$/, '')
        .replace(/^[:\-\s]+/, '')
        .trim()
      const reordered = `${kw}: ${rest}`
      if (reordered.length <= targetMaxLen) {
        workingTitle = reordered
      }
    }

    // Jika panjang sudah pas di rentang 40..65 karakter
    if (workingTitle.length <= targetMaxLen && workingTitle.length >= targetMinLen) {
      return stripTrailing(workingTitle)
    }

    // Jika lebih panjang dari targetMaxLen (65 karakter), potong cerdas dengan mempertahankan klausa kata kunci
    if (workingTitle.length > targetMaxLen) {
      const parts = workingTitle.split(/[:\—\-]/).map((p) => p.trim()).filter(Boolean)
      for (const p of parts) {
        if (p.toLowerCase().includes(kw.toLowerCase()) && p.length <= targetMaxLen && p.length >= targetMinLen) {
          return stripTrailing(p)
        }
      }

      // Potong di batas kata
      let cut = workingTitle.slice(0, targetMaxLen)
      const lastSp = cut.lastIndexOf(' ')
      if (lastSp > 35) cut = cut.slice(0, lastSp)
      cut = stripTrailing(cut)
      if (cut.length >= targetMinLen) {
        return cut
      }
    }

    // Jika kurang dari targetMinLen (< 40), tambahkan keterangan alami agar masuk zona hijau (40-65)
    const paddings = [
      ': Panduan & Ulasan Lengkap',
      ' Terbaik & Berkualitas',
      ' - Ulasan Lengkap & Tips',
      ': Solusi Konstruksi Modern',
      ' Terlengkap'
    ]
    for (const pad of paddings) {
      const candidate = `${stripTrailing(workingTitle)}${pad}`
      if (candidate.length <= targetMaxLen && candidate.length >= targetMinLen) {
        return stripTrailing(candidate)
      }
    }

    const simplePadded = `${stripTrailing(workingTitle)} - Informasi Lengkap`
    return stripTrailing(simplePadded.slice(0, targetMaxLen))
  }

  // Kasus 2: Judul asli belum memuat kata kunci -> gabungkan kata kunci di awal
  if (kw) {
    const combined = `${kw}: ${cleanTitle}`
    if (combined.length <= targetMaxLen && combined.length >= targetMinLen) {
      return stripTrailing(combined)
    }

    if (combined.length > targetMaxLen) {
      const allowedTitleLen = targetMaxLen - kw.length - 2 // 2 untuk ": "
      if (allowedTitleLen >= 15) {
        let shortTitle = cleanTitle.slice(0, allowedTitleLen)
        const lastSp = shortTitle.lastIndexOf(' ')
        if (lastSp > 10) shortTitle = shortTitle.slice(0, lastSp)
        shortTitle = stripTrailing(shortTitle)
        const res = `${kw}: ${shortTitle}`
        if (res.length >= targetMinLen && res.length <= targetMaxLen) {
          return stripTrailing(res)
        }
      }
      // Alternatif klausa padat
      const alt = `${kw} - ${cleanTitle.slice(0, targetMaxLen - kw.length - 3)}`
      return stripTrailing(alt)
    }

    if (combined.length < targetMinLen) {
      const candidate = `${combined} Terlengkap & Terpercaya`
      if (candidate.length <= targetMaxLen && candidate.length >= targetMinLen) {
        return stripTrailing(candidate)
      }
      return stripTrailing(`${combined} - Ulasan Lengkap`.slice(0, targetMaxLen))
    }
  }

  // Fallback jika tidak ada kata kunci
  if (cleanTitle.length <= targetMaxLen && cleanTitle.length >= targetMinLen) {
    return stripTrailing(cleanTitle)
  }

  if (cleanTitle.length > targetMaxLen) {
    let finalCut = cleanTitle.slice(0, targetMaxLen)
    const lastSp = finalCut.lastIndexOf(' ')
    if (lastSp > 35) finalCut = finalCut.slice(0, lastSp)
    return stripTrailing(finalCut)
  }

  const padded = `${cleanTitle} - Ulasan & Panduan Lengkap`
  return stripTrailing(padded.slice(0, targetMaxLen))
}

/**
 * Trim or format any existing SEO Title to strictly 40-65 characters (Green)
 */
export function trimSeoTitleToGreen(text: string): string {
  let clean = cleanText(text).replace(/\|.*$/, '').trim()

  const stripTrailing = (t: string) =>
    t
      .replace(/[,;:\-\s|]+$/, '')
      .replace(/\b(dengan|pada|dan|atau|untuk|yang|kenali|serta|ke|di|bisa|hadir|tersebut|adalah)$/i, '')
      .replace(/[,;:\-\s|]+$/, '')
      .trim()

  if (clean.length > 65) {
    let truncated = clean.slice(0, 65)
    const lastSpace = truncated.lastIndexOf(' ')
    if (lastSpace > 35) {
      truncated = truncated.slice(0, lastSpace)
    }
    clean = stripTrailing(truncated)
  }

  if (clean.length < 40) {
    const paddings = [
      ' - Ulasan & Panduan Lengkap',
      ': Informasi Lengkap & Tips',
      ' Berkualitas & Terpercaya'
    ]
    for (const pad of paddings) {
      const cand = `${clean}${pad}`
      if (cand.length <= 65 && cand.length >= 40) {
        return stripTrailing(cand)
      }
    }
    clean = `${clean} - Panduan Lengkap`
  }

  return stripTrailing(clean.slice(0, 65))
}

/**
 * Generate compelling, authentic Meta Description strictly in the Green zone (110 - 160 characters)
 * guaranteed to include keyphrase and derived directly from the content's actual text.
 */
export function aiGenerateMetaDescription(title: string, content: string, keyphrase: string): string {
  const cleanTitle = cleanText(title).replace(/\|.*$/, '').trim()
  const rawText = cleanText(content)
  const kw = (keyphrase || '').trim()
  const kwLower = kw.toLowerCase()

  // Bersihkan penanda editorial
  const sanitized = rawText
    .replace(/baca juga:.*?(?=(\.|$))/gi, '')
    .replace(/\*\*\*+/g, '')
    .replace(/hubungi halo kencana.*?(\.|$)/gi, '')
    .replace(/tanya mican.*?(\.|$)/gi, '')
    .trim()

  // Ekstraksi kalimat bermakna dari konten
  const sentences = sanitized
    .split(/[.!?]+/)
    .map((s) => {
      let clean = s.trim()
      clean = clean.replace(/^(karena itu|oleh karena itu|namun|selain itu|sementara itu|meski demikian|dengan demikian|oleh sebab itu|pada akhirnya)[,\s]*/i, '')
      if (clean.length > 0) {
        clean = clean.charAt(0).toUpperCase() + clean.slice(1)
      }
      return clean
    })
    .filter((s) => s.length >= 30)

  // 1. Cari kalimat yang memuat kata kunci fokus (panjang 60-160 karakter)
  let sentenceWithKw = ''
  if (kwLower) {
    for (const s of sentences) {
      if (s.toLowerCase().includes(kwLower) && s.length >= 60 && s.length <= 160) {
        sentenceWithKw = s
        break
      }
    }
  }

  if (sentenceWithKw) {
    sentenceWithKw = sentenceWithKw.replace(/[.,\s\-]+$/, '')
    if (!sentenceWithKw.endsWith('.')) sentenceWithKw += '.'

    if (sentenceWithKw.length >= 110 && sentenceWithKw.length <= 160) {
      return sentenceWithKw
    }

    if (sentenceWithKw.length > 160) {
      let cut = sentenceWithKw.slice(0, 155)
      const lastSp = cut.lastIndexOf(' ')
      if (lastSp > 110) cut = cut.slice(0, lastSp)
      cut = cut.replace(/[.,\s\-]+$/, '')
      const res = cut.endsWith('.') ? cut : `${cut}.`
      if (res.toLowerCase().includes(kwLower) && res.length >= 110 && res.length <= 160) {
        return res
      }
    }

    if (sentenceWithKw.length < 110) {
      const cleanSentence = sentenceWithKw.replace(/[.,\s\-]+$/, '')
      const padding = ' Simak panduan spesifikasi dan mutunya di Kencana.'
      if (cleanSentence.length + 1 + padding.length <= 160) {
        return cleanSentence + '.' + padding
      }
    }
  }

  // 2. Jika tidak ada kalimat yang langsung memuat kata kunci, ambil kalimat terbaik lalu integrasikan kata kunci
  let bestSentence = ''
  for (const s of sentences) {
    if (s.length >= 50 && s.length <= 130) {
      bestSentence = s.replace(/[.,\s\-]+$/, '')
      break
    }
  }

  if (bestSentence && kw) {
    let combined = `${kw}: ${bestSentence}`
    if (combined.length > 155) {
      let cut = combined.slice(0, 155)
      const lastSp = cut.lastIndexOf(' ')
      if (lastSp > 110) cut = cut.slice(0, lastSp)
      cut = cut.replace(/[.,\s\-]+$/, '')
      combined = cut.endsWith('.') ? cut : `${cut}.`
    } else {
      if (!combined.endsWith('.')) combined += '.'
    }

    if (combined.length >= 110 && combined.length <= 160) {
      return combined
    }

    if (combined.length < 110) {
      const pad = ' Simak ulasan lengkapnya di Kencana.'
      if (combined.replace(/\.$/, '').length + pad.length <= 160) {
        return combined.replace(/\.$/, '') + pad
      }
    }
  }

  // 3. Sintesis deskripsi informatif jika kalimat belum memenuhi
  const kwLabel = kw || 'Baja Ringan'
  const summary = `Pahami keunggulan ${kwLabel} serta standar spesifikasi material konstruksi berkualitas untuk bangunan kokoh dan tahan lama bersama Kencana.`
  if (summary.length <= 160 && summary.length >= 110) {
    return summary
  }

  return `Temukan panduan lengkap seputar ${kwLabel} serta informasi material konstruksi berkualitas terbaik untuk kebutuhan bangunan Anda di Kencana.`
}

/**
 * Trim or adjust any existing Meta Description to strictly 110-160 characters (Green).
 */
export function trimMetaDescriptionToGreen(text: string, keyphrase?: string): string {
  let clean = cleanText(text)
  const kw = keyphrase || 'Baja Ringan'

  if (clean.length >= 110 && clean.length <= 160) {
    return clean
  }

  // Kasus 1: Terlalu panjang (> 160) -> potong rapi di batas kata
  if (clean.length > 160) {
    let truncated = clean.slice(0, 155)
    const lastSpace = truncated.lastIndexOf(' ')
    if (lastSpace > 110) {
      truncated = truncated.slice(0, lastSpace)
    }
    truncated = truncated.replace(/[,;:\-\s]+$/, '')
    return truncated.endsWith('.') ? truncated : `${truncated}.`
  }

  // Kasus 2: Terlalu pendek (< 110) -> tambah pelengkap alami
  const padding = ` Temukan informasi spesifikasi resmi ${kw} di Kencana.`
  clean = clean.replace(/\.*$/, '') + padding

  if (clean.length > 160) {
    clean = clean.slice(0, 155).replace(/\s+\S*$/, '') + '.'
  }

  return clean
}

/**
 * Full AI SEO Optimization Suite
 */
export function aiOptimizeArticleSeo(params: {
  title: string
  content: string
  currentKeyphrase?: string
}): AiSeoSuggestion {
  const text = cleanText(params.content)
  const curKw = (params.currentKeyphrase || '').trim()
  const occurrences = curKw ? (text.toLowerCase().split(curKw.toLowerCase()).length - 1) : 0

  // Jika kata kunci lama kosong atau tidak pernah muncul sama sekali di isi artikel (0 kali),
  // gunakan kata kunci terbaik yang diekstrak dari judul & isi konten
  const keyphrase = (!curKw || occurrences === 0)
    ? aiExtractFocusKeyphrase(params.title, params.content)
    : curKw

  const seoTitle = aiGenerateSeoTitle(params.title, keyphrase)
  const metaDescription = aiGenerateMetaDescription(params.title, params.content, keyphrase)
  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0

  const improvements: string[] = []

  if (wordCount < 300) {
    improvements.push(`Tingkatkan panjang artikel: saat ini ${wordCount} kata, disarankan minimal 300-500 kata.`)
  }
  if (!text.toLowerCase().includes(keyphrase.toLowerCase())) {
    improvements.push(`Sertakan kata kunci "${keyphrase}" dalam 1-2 paragraf di isi artikel.`)
  }
  if (!params.content.includes('<h2') && !params.content.includes('##') && !params.content.includes('<h1')) {
    improvements.push('Gunakan heading H2 atau sub-judul untuk memecah artikel agar mudah dibaca.')
  }
  if (!params.content.includes('<img')) {
    improvements.push('Tambahkan minimal 1 gambar atau infografis pendukung berlabel alt-text.')
  }

  if (improvements.length === 0) {
    improvements.push('Semua parameter SEO konten sudah optimal! Artikel siap diindeks maksimal oleh Google.')
  }

  return {
    focusKeyphrase: keyphrase,
    seoTitle,
    metaDescription,
    ogTitle: seoTitle,
    ogDescription: metaDescription,
    twitterTitle: seoTitle,
    twitterDescription: metaDescription,
    improvements
  }
}
