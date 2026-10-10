const fs = require('fs');

const html = fs.readFileSync('frontend/website/scratch/page_nok-genteng.html', 'utf8');

const ids = ['8ce3916', '787c32c', '32301bc', '92b4e4f'];

for (const id of ids) {
  const pos = html.indexOf(id);
  console.log(`\n=== ID: ${id} at pos ${pos} ===`);
  if (pos !== -1) {
    // print snippet around pos
    const snippet = html.slice(pos - 100, pos + 300);
    console.log(snippet);
  }
}
