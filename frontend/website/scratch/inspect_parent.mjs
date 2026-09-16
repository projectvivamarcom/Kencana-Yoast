import fs from 'fs';

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/11338/content.md', 'utf8');

const idx = content.indexOf('a6e4b6e');
const before = content.slice(Math.max(0, idx - 3000), idx);
const lines = before.split('<div').filter(s => s.includes('data-id='));
for (const l of lines) {
  const m = l.match(/data-id="([^"]+)"/);
  const c = l.match(/class="([^"]+)"/);
  const s = l.match(/data-settings="([^"]+)"/);
  if (m) console.log('data-id:', m[1], 'class:', c ? c[1] : '', 'settings:', s ? s[1] : '');
}

