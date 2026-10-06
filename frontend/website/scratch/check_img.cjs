const https = require('https');
const fs = require('fs');
const path = require('path');

const images = [
  {
    url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/03/Group-48097006-1.png',
    filenameActual: 'hero-section-1-new.png'
  }
];

function getHeaders(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { method: 'HEAD' }, (res) => {
      resolve({ status: res.statusCode, type: res.headers['content-type'], size: res.headers['content-length'] });
    }).on('error', reject);
  });
}

async function main() {
  for (const img of images) {
    const dest = `C:/Kencana-Yoast/frontend/website/public/assets/img/${img.filenameActual}`;
    console.log('File size:', fs.statSync(dest).size);
    console.log('Checking URL headers...');
    const info = await getHeaders(img.url);
    console.log('URL headers:', info);
  }
}

main();
