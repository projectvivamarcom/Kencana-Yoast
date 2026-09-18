import fs from 'fs'

async function testVisionReng() {
  const filePath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/assets/struktural/prod-reng-asimetris-raw.png'
  const base64 = fs.readFileSync(filePath).toString('base64')

  const systemPrompt = `Anda adalah MiCan, asisten virtual resmi KENCANA Indonesia.
PANDUAN KLASIFIKASI VISUAL MATERIAL BAJA RINGAN:
Anda harus teliti membedakan RENG vs KANAL C dari bentuk penampangnya:
1. RENG (Profil Topi / Top Hat / Trapesium / Reng Asimetris):
   - Bentuk potongan melintang mirip trapesium atau topi terbalik.
   - Bagian atas berupa puncak datar, dua sisi miring ke bawah, dan memiliki DUA SAYAP MENJULUR KE LUAR (outward flanges) di kedua sisi bawah untuk tempat sekrup ke kasau.
   - Jika bentuknya ceper seperti topi dengan sayap keluar di bawah: INI ADALAH RENG (RENG KENCANA / RENG ASIMETRIS), BUKAN KANAL C!
2. KANAL C (Truss C / C-Channel / C75 / C100):
   - Berpenampang kotak huruf "C". Memiliki 1 punggung vertikal tegak lurus, 2 sayap horizontal, dan 2 BIBIR DITEKUK KE DALAM (inward lips). Rongganya menghadap ke samping, BUKAN ke bawah.
3. HOLLOW PLAFON: Pipa kotak persegi (2x4, 4x4).
4. FLOORDECK: Plat lembaran lebar bergelombang tinggi untuk cor lantai.

Instruksi:
- Periksa gambar: jika bentuknya bertampang topi/trapesium dengan 2 sayap keluar di bawah, segera identifikasi sebagai RENG KENCANA (Reng Asimetris / Reng Baja Ringan).
- Jawab secara ramah, detail, sinkron dengan pertanyaan pengguna, dan sebutkan fungsi serta spesifikasinya.`

  const payload = {
    model: 'qwen/qwen3.8-27b',
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Tolong periksa dan jelaskan gambar ini.' },
          { type: 'image_url', image_url: { url: `data:image/png;base64,${base64}` } }
        ]
      }
    ],
    temperature: 0.1,
    max_tokens: 500
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer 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'
    },
    body: JSON.stringify(payload)
  })

  const data = await res.json()
  console.log('Result for Reng:\n', data.choices?.[0]?.message?.content)
}

testVisionReng()

