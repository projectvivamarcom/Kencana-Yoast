const fs = require('fs');
const https = require('https');

https.get('https://kencanaindonesia.co.id/detail-produk-roofing-wailing-genteng-genteng-cakra/', { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const idx = data.indexOf('id="Aksesoris');
    fs.writeFileSync('frontend/website/scratch/cakra_aksesoris.html', data.substring(idx, idx + 10000));
    console.log('Saved', fs.statSync('frontend/website/scratch/cakra_aksesoris.html').size, 'bytes');
  });
});
