import fs from 'fs'

async function testVisionBoth() {
  const cnpPath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/assets/img/CNP-1-1.png'
  const rengPath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/assets/struktural/prod-reng-asimetris-raw.png'

  const systemPrompt = `Anda adalah MiCan, asisten virtual resmi KENCANA Indonesia (PT Kepuh Kencana Arum).

PROTOKOL IDENTIFIKASI VISUAL PRESIFIKASI BAJA RINGAN:
Lakukan analisis bentuk penampang (cross-section) langkah demi langkah:

1. Amati arah tekukan bibir di ujung profil:
   A. JIKA UJUNGNYA MENEKUK KE DALAM (Inward Lips):
      - Profil membentuk huruf "C" kotak tegak (ada punggung vertikal tegak lurus, dan dua bibir kecil menekuk ke arah dalam).
      - Tinggi penampang besar (75 mm / C75).
      - HASIL KLASIFIKASI: KANAL C / KENCANA TRUSS (C75 / C100). Fungsi: Kuda-kuda utama atap, tiang/balok struktur.

   B. JIKA UJUNG BAWAHNYA MENJULUR KE LUAR (Outward Flanges):
      - Profil membentuk "Topi / Trapesium" ceper (ada puncak datar di atas, dua sisi miring, dan dua bibir sayap membentang melebar ke luar kiri-kanan).
      - Profil tampak ceper/pendek (tinggi ~30 mm).
      - HASIL KLASIFIKASI: RENG KENCANA (Reng Asimetris / Batten). Fungsi: Tumpuan langsung genteng/penutup atap di atas kuda-kuda.

   C. JIKA BERBENTUK KOTAK TERTUTUP PERSEGI (4 sisi tertutup):
      - HASIL KLASIFIKASI: HOLLOW PLAFON KENCANA (2x4, 4x4).

   D. JIKA LEMBARAN GELOMBANG LEBAR UNTUK COR BETON:
      - HASIL KLASIFIKASI: FLOORDECK / BONDEK (Ecodeck 1000).

2. SINKRONISASI DENGAN TEKS / PERTANYAAN USER:
   - Jawab secara tepat dan selaras dengan apa yang ditanyakan user. Jika user menanyakan kesesuaian, spesifikasi, atau fungsinya, berikan jawaban yang relevan dan solutif.
   - Sertakan katalog resmi Kencana: https://kencanaindonesia.co.id/pdfviewer/katalog-kencana/?auto_viewer=true#page=&zoom=page-fit&pagemode=none
   - Sertakan WhatsApp CS resmi Kencana: https://wa.me/6281131158000`

  async function ask(path, question) {
    const b64 = fs.readFileSync(path).toString('base64')
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer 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'
      },
      body: JSON.stringify({
        model: 'qwen/qwen3.8-27b',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: question },
              { type: 'image_url', image_url: { url: `data:image/png;base64,${b64}` } }
            ]
          }
        ],
        temperature: 0.1,
        max_tokens: 400
      })
    })
    const data = await res.json()
    return data.choices?.[0]?.message?.content
  }

  console.log('=== HASIL TEST RENG ===\n', await ask(rengPath, 'Tolong periksa dan jelaskan gambar ini.'))
  console.log('\n=== HASIL TEST KANAL C ===\n', await ask(cnpPath, 'ini produk apa ?'))
}

testVisionBoth()

