import fs from 'fs'

async function testVision() {
  const filePath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/images/logo/logo-kencana-icon.png'
  const base64 = fs.readFileSync(filePath).toString('base64')
  const payload = {
    model: 'qwen/qwen3.8-27b',
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Jelaskan gambar ini dalam Bahasa Indonesia.' },
          { type: 'image_url', image_url: { url: `data:image/png;base64,${base64}` } }
        ]
      }
    ],
    max_tokens: 200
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
  console.log('Result:', JSON.stringify(data, null, 2))
}

testVision()

