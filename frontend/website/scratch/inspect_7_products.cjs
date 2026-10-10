const fs = require('fs');
const path = require('path');

const targets = [
  {
    name: 'nokcropping',
    url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokcropping/'
  },
  {
    name: 'nok-genteng',
    url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-genteng/'
  },
  {
    name: 'nokbulat',
    url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokbulat/'
  },
  {
    name: 'nok-atap-standart',
    url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-atap-standart/'
  },
  {
    name: 'atap-lengkung',
    url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-atap-lengkung/'
  },
  {
    name: 'nok-spc',
    url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-spc/'
  },
  {
    name: 'turbin-ventilator',
    url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-turbin-ventilator/'
  }
];

async function run() {
  for (const t of targets) {
    console.log(`\n========================================\nPRODUCT: ${t.name}\nURL: ${t.url}\n========================================`);
    try {
      const res = await fetch(t.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      const html = await res.text();
      fs.writeFileSync(path.join(__dirname, `page_${t.name}.html`), html);
      
      // Find all img tags and extract attributes
      const imgRegex = /<img\s+([^>]+)>/gi;
      let match;
      const images = [];
      while ((match = imgRegex.exec(html)) !== null) {
        const attrs = match[1];
        const srcMatch = attrs.match(/src=["']([^"']+)["']/i);
        const altMatch = attrs.match(/alt=["']([^"']*)["']/i);
        const classMatch = attrs.match(/class=["']([^"']*)["']/i);
        if (srcMatch) {
          images.push({
            src: srcMatch[1],
            alt: altMatch ? altMatch[1] : '',
            class: classMatch ? classMatch[1] : ''
          });
        }
      }

      // Also find background-image urls
      const bgRegex = /url\(["']?([^"')]+?\.(?:png|jpg|jpeg|webp))["']?\)/gi;
      while ((match = bgRegex.exec(html)) !== null) {
        images.push({
          src: match[1],
          alt: '[background-image]',
          class: ''
        });
      }

      // Filter out global theme assets
      const relevant = images.filter(img => {
        const s = img.src.toLowerCase();
        return !s.includes('logo') && !s.includes('icon') && !s.includes('whatsapp') && !s.includes('wa.svg') && !s.includes('fav') && !s.includes('font');
      });

      console.log(`Found ${relevant.length} relevant images:`);
      for (const img of relevant) {
        console.log(`- SRC: ${img.src}`);
        if (img.alt) console.log(`  ALT: ${img.alt}`);
      }
    } catch (e) {
      console.error(`Error fetching ${t.name}:`, e.message);
    }
  }
}

run();
