import fs from 'fs'

async function testVisionCNP() {
  const filePath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/assets/img/CNP-1-1.png'
  const base64 = fs.readFileSync(filePath).toString('base64')
  const payload = {
    model: 'qwen/qwen3.8-27b',
    messages: [
      {
        role: 'system',
        content: `Anda adalah MiCan, asisten virtual resmi KENCANA (Ahlinya Baja Ringan Indonesia).
Pedoman Identifikasi Visual:
1. Analisa bentuk fisik, penampang, dan profil material yang ada pada gambar terlebih dahulu.
   - Jika profil berbentuk penampang huruf "C" (dengan bibir tekukan ke dalam / lip) dan rusuk pengaku emboss Kencana, itu adalah: Kanal C / Kencana Truss C75 (baja ringan untuk rangka kuda-kuda utama atap).
   - Jika profil berbentuk topi / trapesium kecil berpenampang U, itu adalah: Reng Kencana (dudukan atap/genteng).
   - Jika profil berbentuk pipa kotak persegi / hollow, itu adalah: Hollow Plafon Kencana (2x4, 4x4).
   - Jika lembaran gelombang lebar untuk lantai cor beton bertulang, itu adalah: Floordeck / Bondek (Ecodeck 1000).
   - Jika lembaran penutup atap bergelombang, itu adalah: Atap Gelombang / Spandek / Genteng Metal.
2. Jelaskan dengan ramah, sebutkan nama produk, fungsi, spesifikasi, dan keunggulannya.`
      },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'ini produk apa ?' },
          { type: 'image_url', image_url: { url: `data:image/png;base64,${base64}` } }
        ]
      }
    ],
    temperature: 0.2,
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
  console.log('Vision Answer:\n', data.choices?.[0]?.message?.content)
}

testVisionCNP()

