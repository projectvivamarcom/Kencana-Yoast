import fs from 'fs';
import path from 'path';

const files = [
  { name: 'Hollow', path: 'C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/15564/content.md' },
  { name: 'Wall Angle', path: 'C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/15565/content.md' },
  { name: 'Shadow Line', path: 'C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/15566/content.md' },
  { name: 'Furing', path: 'C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/15567/content.md' }
];

for (const item of files) {
  const content = fs.readFileSync(item.path, 'utf8');
  console.log(`\n================== ${item.name} ==================`);
  
  // Extract all text inside elementor headings and text editors
  const texts = [];
  const textRegex = /<(?:h[1-6]|p|span|div|li)[^>]*>([^<]+)<\/(?:h[1-6]|p|span|div|li)>/gi;
  let match;
  while ((match = textRegex.exec(content)) !== null) {
    const t = match[1].trim();
    if (t.length > 3 && !t.startsWith('&') && !t.includes('{') && !t.includes('function') && !t.includes('var ')) {
      texts.push(t);
    }
  }

  // Extract all images
  const images = [];
  const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
  while ((match = imgRegex.exec(content)) !== null) {
    if (!match[1].includes('data:image') && !match[1].includes('plugins') && !match[1].includes('themes')) {
      images.push(match[1]);
    }
  }

  // Also extract data-src or webp
  const dataSrcRegex = /data-(?:lazy-)?src=["']([^"']+)["']/gi;
  while ((match = dataSrcRegex.exec(content)) !== null) {
    if (!match[1].includes('data:image') && !match[1].includes('plugins') && !match[1].includes('themes')) {
      images.push(match[1]);
    }
  }

  console.log('Unique Images:');
  console.log([...new Set(images)].slice(0, 15));

  console.log('Sample Text Extracted (first 60 items):');
  const uniqueTexts = [...new Set(texts)].filter(t => 
    !t.includes('MonsterInsights') && 
    !t.includes('Google') && 
    !t.includes('gtag') && 
    !t.includes('window.') &&
    !t.includes('WordPress')
  );
  console.log(uniqueTexts.slice(0, 60));
}
