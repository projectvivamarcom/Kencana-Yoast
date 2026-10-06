const https = require('https');

const cssUrls = [
  'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-36130.css'
];

function fetch(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

async function main() {
  for (const url of cssUrls) {
    console.log('Fetching', url);
    const css = await fetch(url);
    const bgMatches = css.match(/url\(['"]?([^'")]+)['"]?\)/g);
    console.log('Backgrounds in', url, ':', [...new Set(bgMatches || [])]);
  }
}

main();
