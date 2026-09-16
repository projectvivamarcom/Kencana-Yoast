import sharp from 'sharp';
import fs from 'fs';

const files = [
  'public/assets/struktural/Mask-group-3.png',      // 40x60
  'public/assets/struktural/Mask-group-1-1.png',    // 20x20
  'public/assets/struktural/Group-48096966.png',    // 20x40
  'public/assets/struktural/pipa-galvanis-15x35-1.png', // 15x35
  'public/assets/struktural/Mask-group-3-1.png',    // 35x35
  'public/assets/struktural/Mask-group-4.png'       // 40x40
];

async function run() {
  for (const f of files) {
    if (fs.existsSync(f)) {
      const meta = await sharp(f).metadata();
      console.log(`${f}: ${meta.width}x${meta.height}, channels: ${meta.channels}, format: ${meta.format}`);
    } else {
      console.log('NOT FOUND:', f);
    }
  }
}

run();

