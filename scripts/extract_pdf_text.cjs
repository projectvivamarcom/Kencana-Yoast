const fs = require('fs');
const path = require('path');

async function extractPdfText(pdfPath) {
  if (!fs.existsSync(pdfPath)) {
    throw new Error('File not found: ' + pdfPath);
  }

  // Load pdfjs-dist legacy build
  const pdfjs = require(path.resolve(__dirname, '../frontend/website/node_modules/pdfjs-dist/legacy/build/pdf.js'));

  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const doc = await pdfjs.getDocument({ data }).promise;

  let fullText = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(' ');
    fullText += pageText + '\n\n';
  }

  return fullText.trim();
}

if (require.main === module) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node extract_pdf_text.cjs <path-to-pdf>');
    process.exit(1);
  }

  extractPdfText(file)
    .then(text => {
      process.stdout.write(text);
    })
    .catch(err => {
      console.error(err.message);
      process.exit(1);
    });
}

module.exports = { extractPdfText };
