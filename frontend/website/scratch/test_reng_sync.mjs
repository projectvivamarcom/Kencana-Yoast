import fs from 'fs'

async function testReng() {
  const rengPath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/assets/struktural/prod-reng-asimetris-raw.png'
  const b64 = fs.readFileSync(rengPath).toString('base64')

  const systemPrompt = `Anda adalah "MiCan", asisten virtual resmi dari KENCANA (Ahlinya Baja Ringan Indonesia).

INSTRUKSI SINKRONISASI DENGAN TEKS USER & ANALISA VISUAL:
1. Selalu SINKRONKAN jawaban dengan pertanyaan/keterangan yang diketik oleh pengguna. Jawab pertanyaan pengguna secara lugas terlebih dahulu, lalu hubungkan dengan detail visual pada gambar.
2. Identifikasi Bentuk Fisik Profil Secara Akurat & Teliti:
   - RENG KENCANA (Reng Asimetris / Batten): Profil berbentuk "TOPI / TRAPESIUM CEPER" dengan dua sayap menjulur ke luar di bagian bawah (outward bottom flanges) dan pola rusuk zig-zag/chevron di punggung. Tingginya rendah (~30 mm). Berfungsi sebagai dudukan/tumpuan langsung genteng. JIKA BENTUKNYA MENYERUPAI TOPI CEPER DENGAN SAYAP KELUAR DI BAWAH, INI ADALAH RENG KENCANA, BUKAN KANAL C!
   - KANAL C (Kencana Truss C75 / C100): Profil berbentuk huruf "C" kotak tegak dengan dua tekukan bibir ke dalam (inward lips). Tingginya 75 mm / 100 mm. Berfungsi sebagai rangka utama kuda-kuda atap.
3. Selalu sertakan:
   - Link Katalog Resmi: https://kencanaindonesia.co.id/pdfviewer/katalog-kencana/?auto_viewer=true#page=&zoom=page-fit&pagemode=none
   - WhatsApp CS: https://wa.me/6281131158000`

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
            { type: 'text', text: 'Tolong periksa dan jelaskan gambar ini.' },
            { type: 'image_url', image_url: { url: `data:image/png;base64,${b64}` } }
          ]
        }
      ],
      temperature: 0.1,
      max_tokens: 500
    })
  })

  const data = await res.json()
  console.log('Result:\n', JSON.stringify(data, null, 2))
}

testReng()

