import http from 'http';

const routes = [
  '/produk-pendukung',
  '/produk-pendukung/',
  '/products?cat=talang',
  '/products?cat=baut',
  '/products?cat=insulasi',
  '/detail-produk-pendukung-talang',
  '/detail-produk-pendukung-talang/',
  '/detail-produk-pendukung-baut',
  '/detail-produk-pendukung-baut/',
  '/detail-produk-pendukung-bubble-insulation',
  '/detail-produk-pendukung-bubble-insulation/'
];

async function checkRoute(r) {
  return new Promise(resolve => {
    http.get(`http://localhost:3000${r}`, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          route: r,
          status: res.statusCode,
          hasContent: data.length > 500,
          title: (data.match(/<title>(.*?)<\/title>/) || [])[1] || ''
        });
      });
    }).on('error', err => {
      resolve({ route: r, status: 'ERROR: ' + err.message });
    });
  });
}

async function run() {
  console.log('Testing routes...');
  for (const r of routes) {
    const res = await checkRoute(r);
    console.log(`[${res.status}] ${res.route} -> Title: "${res.title}"`);
  }
}

run();

