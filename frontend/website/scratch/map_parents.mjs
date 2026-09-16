import fs from 'fs';

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/11338/content.md', 'utf8');

// List of all top level parent containers
const parents = [
  { id: '33a932d', name: 'Parent 33a932d (contains 19c8d7b)' },
  { id: 'fbe1ffc', name: 'Parent fbe1ffc' },
  { id: 'c030096', name: 'Parent c030096' },
  { id: 'e6a79df', name: 'Parent e6a79df' }
];

for (const p of parents) {
  const idx = content.indexOf(p.id);
  if (idx !== -1) {
    const snippet = content.slice(idx, idx + 4000);
    console.log(`=== ${p.name} ===`);
    // Find headings inside this parent
    const headings = snippet.match(/<h[1-6][^>]*>([^<]+)<\/h[1-6]>/g);
    console.log('Headings:', headings);
    // Find IDs
    const ids = snippet.match(/id="([^"]+)"/g);
    console.log('IDs:', ids);
  }
}

