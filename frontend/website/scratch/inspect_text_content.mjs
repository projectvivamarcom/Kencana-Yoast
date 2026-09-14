import fs from 'fs';

const scraped = JSON.parse(fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/scratch/scrape_pendukung_pages.json', 'utf8'));

for (const key in scraped) {
  console.log(`========================================`);
  console.log(`PAGE: ${key}`);
  console.log(`URL: ${scraped[key].url}`);
  console.log(`TITLE: ${scraped[key].title}`);
  console.log(`TEXT BLOCKS (${scraped[key].textBlocks.length}):`);
  scraped[key].textBlocks.forEach((tb, i) => {
    const txt = (tb.text || '').replace(/\s+/g, ' ').trim();
    if (txt) console.log(`[${i}] [${tb.tag}] ${txt}`);
  });
}
