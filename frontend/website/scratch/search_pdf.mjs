import fs from 'fs';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.js';

const data = new Uint8Array(fs.readFileSync('public/docs/KATALOG KENCANA 2026_compressed.pdf'));

async function parsePdf() {
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;
  console.log('PDF loaded, total pages:', pdf.numPages);

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const str = textContent.items.map(item => item.str).join(' ');
    const upper = str.toUpperCase();
    if (upper.includes('KANAL C') || upper.includes('RENG') || upper.includes('KANALUM') || upper.includes('ECODECK') || upper.includes('FLOORDECK') || upper.includes('CNP')) {
      console.log(`\n=== Page ${i} ===`);
      console.log(str.substring(0, 300));
    }
  }
}

parsePdf().catch(console.error);

