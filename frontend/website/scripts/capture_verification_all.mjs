import { execSync } from 'child_process';
import path from 'path';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const artifactDir = 'C:\\Users\\KENCANA\\.gemini\\antigravity\\brain\\c46dfd81-9194-4f61-ae8f-c2a88dc0c721';

const pages = [
  {
    name: 'verify_pipa_galvanis_clean.png',
    url: 'http://localhost:3000/products?cat=pipa-galvanis',
    size: '1440,5500'
  },
  {
    name: 'verify_pintu_classic_clean.png',
    url: 'http://localhost:3000/produk-sub-dekoratif-pintu-classic',
    size: '1440,1600'
  },
  {
    name: 'verify_featured_products_clean.png',
    url: 'http://localhost:3000/#produk',
    size: '1440,2400'
  }
];

for (const p of pages) {
  const outFile = path.join(artifactDir, p.name);
  console.log(`Capturing ${p.name}...`);
  try {
    execSync(`"${edgePath}" --headless --disable-gpu --window-size=${p.size} --virtual-time-budget=6000 --screenshot="${outFile}" "${p.url}"`, {
      timeout: 35000
    });
    console.log(`Saved ${p.name}`);
  } catch (err) {
    console.error(`Failed ${p.name}:`, err.message);
  }
}

