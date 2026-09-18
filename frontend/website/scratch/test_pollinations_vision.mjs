import fs from 'fs'

async function testPollinationsDetail() {
  const rengPath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/assets/struktural/prod-reng-asimetris-raw.png'
  const cnpPath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/assets/img/CNP-1-1.png'
  const b64Reng = fs.readFileSync(rengPath).toString('base64')
  const b64Cnp = fs.readFileSync(cnpPath).toString('base64')

  const systemPrompt = `Anda adalah MiCan, asisten virtual resmi PT Kepuh Kencana Arum (KENCANA Ahlinya Baja Ringan).
PANDUAN IDENTIFIKASI VISUAL MATERIAL:
1. RENG KENCANA (Reng Asimetris & Simetris):
   - Bentuk Penampang: Profil TOPI / TRAPESIUM ceper (tinggi hanya ~30 mm).
   - CIRI UTAMA: Memiliki DUA SAYAP BAWAH MENJULUR/MEREKAH KE LUAR (outward flanges) di kedua sisi bawah.
   - Fungsi: Rangka dudukan/tumpuan langsung genteng.
2. KANAL C (Kencana Truss C75 / C100):
   - Bentuk Penampang: Balok huruf "C" tegak tinggi (75 mm / 100 mm).
   - CIRI UTAMA: Kedua bibir ujungnya MENEKUK KE DALAM (inward lips) 90 derajat.
   - Fungsi: Rangka utama kuda-kuda atap, kasau, balok.`

  async function check(b64, label) {
    const res = await fetch('https://text.pollinations.ai/openai/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Periksa gambar ini secara teliti. Apakah ini Reng Kencana atau Kanal C? Jelaskan ciri fisiknya.' },
              { type: 'image_url', image_url: { url: 'data:image/png;base64,' + b64 } }
            ]
          }
        ],
        temperature: 0.1
      })
    })

    const data = await res.json()
    console.log(`=== ${label} ===\n`, data.choices?.[0]?.message?.content)
  }

  await check(b64Reng, 'TEST RENG')
  await check(b64Cnp, 'TEST KANAL C')
}

testPollinationsDetail()

