import fs from 'fs'

async function testChatVisionCNP() {
  const filePath = 'd:/Website/KMB/Project-kencana-new/frontend/website/public/assets/img/CNP-1-1.png'
  const base64 = fs.readFileSync(filePath).toString('base64')
  const dataUrl = `data:image/png;base64,${base64}`

  const payload = {
    message: 'ini produk apa ?',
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
  console.log('Result from /api/chat Vision:\n', data.reply)
}

testChatVisionCNP()

