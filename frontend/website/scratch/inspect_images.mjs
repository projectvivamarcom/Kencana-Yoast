import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const dir = 'public/assets/pendukung';
const files = [
  'section-talang-scaled.png',
  'Group-48096234-3.png',
  'talang-3.png',
  'Group-48096485-3.png',
  'Group-48096616-scaled.png',
  'Group-48096458-2-1.png',
  'spesifikasi-2-scaled.png',
  'Group-48096299-1-2.png',
  'Group-48096521-scaled.png',
  'Group-48096834.jpg',
  'Group-48096933.png',
  'Group-48097000.png',
  'Group-48096827-scaled.png',
  'Group-48096834-1.png',
  'Group-48096863-scaled.png',
  'Group-48096970.png'
];

async function run() {
  for (const f of files) {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) {
      const meta = await sharp(p).metadata();
      console.log(`${f.padEnd(30)} ${meta.width}x${meta.height} (${meta.format})`);
    } else {
      console.log(`${f.padEnd(30)} NOT FOUND`);
    }
  }
}

run();

