import fs from 'fs';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.js';

const data = new Uint8Array(fs.readFileSync('public/docs/KATALOG KENCANA 2026_compressed.pdf'));

async function parsePages(start, end) {
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;

  for (let i = start; i <= end; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const str = textContent.items.map(item => item.str).join(' ');
    console.log(`\n================== Page ${i} ==================`);
    console.log(str);
  }
}

parsePages(28, 41).catch(console.error);

