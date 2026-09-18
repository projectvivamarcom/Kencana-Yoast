import fs from 'fs'

async function testChatVision() {
  const filePath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/images/logo/logo-kencana-icon.png'
  const base64 = fs.readFileSync(filePath).toString('base64')
  const dataUrl = `data:image/png;base64,${base64}`

  const payload = {
    message: 'Apakah ini logo resmi produk Kencana?',
    image: dataUrl,
    messages: []
  }

  const res = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  const data = await res.json()
  console.log('Result from /api/chat Vision:', JSON.stringify(data, null, 2))
}

testChatVision()

