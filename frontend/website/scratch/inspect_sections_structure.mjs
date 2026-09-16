import fs from 'fs';

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/11338/content.md', 'utf8');

const sections = ['Spesifikasi', 'Fitur', 'Tipe', 'Aksesori', 'Instalasi'];
for (const s of sections) {
  let idx = 0;
  while ((idx = content.indexOf(s, idx)) !== -1) {
    if (content.slice(idx - 10, idx + 30).includes('id=') || content.slice(idx - 10, idx + 30).includes('heading-title')) {
      console.log(`[${s}] found at ${idx}:`);
      console.log(content.slice(Math.max(0, idx - 200), idx + 200));
      console.log('-------------------------------------------');
    }
    idx += s.length;
  }
}

