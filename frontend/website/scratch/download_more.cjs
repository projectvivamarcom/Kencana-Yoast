const https = require('https');
const fs = require('fs');

const urls = [
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096933.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096290-2.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/04/Group-48096489.png'
];

async function downloadAll() {
  for (const u of urls) {
    const filename = u.split('/').pop();
    const dest = 'scratch/' + filename;
    await new Promise((resolve) => {
      const f = fs.createWriteStream(dest);
      https.get(u, (res) => {
        res.pipe(f);
        f.on('finish', () => {
          f.close(() => {
            console.log('Downloaded', filename);
            resolve();
          });
        });
      }).on('error', (e) => { console.error(e); resolve(); });
    });
  }
}
downloadAll();
