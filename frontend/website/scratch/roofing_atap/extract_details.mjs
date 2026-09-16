import fs from 'fs';

const products = [
  'ecoclip',
  'ecosnap',
  'ecospan',
  'ecotrim',
  'econine',
  'gelombang-bulat',
  'kr3',
  'kr5'
];

for (const id of products) {
  const html = fs.readFileSync(`scratch/roofing_atap/${id}.html`, 'utf8');
  
  // Extract paragraphs in main content
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m;
  const pList = [];
  while ((m = pRegex.exec(html)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
    if (text.length > 20 && !text.includes('Copyright') && !text.includes('PT Kencana') && !pList.includes(text)) {
      pList.push(text);
    }
  }

  // Extract h2 / h3
  const hRegex = /<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/gi;
  const hList = [];
  while ((m = hRegex.exec(html)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
    if (text.length > 5 && !hList.includes(text)) {
      hList.push(text);
    }
  }

  console.log(`\n=================== ${id} ===================`);
  console.log('Headings:', hList.slice(0, 10));
  console.log('Paragraphs:', pList.slice(0, 8));
}

