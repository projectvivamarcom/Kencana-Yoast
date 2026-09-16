import fs from 'fs';

const files = [
  'ecoclip',
  'ecosnap',
  'ecospan',
  'ecotrim',
  'econine',
  'gelombang-bulat',
  'kr3',
  'kr5'
];

for (const id of files) {
  const html = fs.readFileSync(`scratch/roofing_atap/${id}.html`, 'utf8');
  const title = (html.match(/<title>([^<]+)<\/title>/i) || [])[1] || '';
  const canonical = (html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i) || [])[1] || '';
  
  const hRegex = /<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m;
  const headings = [];
  while ((m = hRegex.exec(html)) !== null) {
    const text = m[2].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
    if (text && text.length < 200 && !headings.includes(text)) headings.push(text);
  }
  
  // Find key images like spesifikasi-*.png, GLB model, drawing
  const imgRegex = /src=["']([^"']+)["']/gi;
  const keyImages = [];
  while ((m = imgRegex.exec(html)) !== null) {
    const s = m[1];
    if (s.includes('spesifikasi') || s.includes('.glb') || s.includes('Spek-') || s.includes('Group-48096') || s.includes('Mask-group')) {
      const bName = s.split('/').pop().split('?')[0];
      if (!keyImages.includes(bName)) keyImages.push(bName);
    }
  }

  console.log(`\n================= ${id.toUpperCase()} =================`);
  console.log('Title:', title);
  console.log('Canonical:', canonical);
  console.log('Headings:', headings);
  console.log('Key Assets:', keyImages);
}

