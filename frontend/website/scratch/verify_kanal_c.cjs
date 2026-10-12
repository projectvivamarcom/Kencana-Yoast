const http = require('http');

http.get('http://localhost:3000/detail-produk-struktural-rangka-atap-kanal-c', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const matches = data.match(/\/assets\/struktural\/showcase-kanal-c-[^"']+/g);
    console.log('Found showcase images in HTML:');
    console.log(matches);
  });
}).on('error', err => {
  console.error('Request error:', err);
});
