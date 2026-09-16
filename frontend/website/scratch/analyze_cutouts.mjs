import sharp from 'sharp';

const files = [
  { file: 'public/assets/struktural/Mask-group-3.png', name: '40x60' },
  { file: 'public/assets/struktural/Mask-group-1-1.png', name: '20x20' },
  { file: 'public/assets/struktural/Group-48096966.png', name: '20x40' },
  { file: 'public/assets/struktural/pipa-galvanis-15x35-1.png', name: '15x35' },
  { file: 'public/assets/struktural/Mask-group-3-1.png', name: '35x35' },
  { file: 'public/assets/struktural/Mask-group-4.png', name: '40x40' }
];

async function analyze() {
  for (const item of files) {
    const img = sharp(item.file);
    const meta = await img.metadata();
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    
    // Find bounding box of non-transparent pixels, or dark pixels
    // Since images might have transparent background (channels=4)
    let minX = info.width, maxX = 0, minY = info.height, maxY = 0;
    
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const idx = (y * info.width + x) * info.channels;
        const a = info.channels === 4 ? data[idx + 3] : 255;
        // if not transparent and not pure white (in case it has white bg)
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        const isNotWhite = (r < 245 || g < 245 || b < 245);
        if (a > 20 && isNotWhite) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    
    // Check horizontal projection to find the gap between pipe and text
    const rowCounts = new Array(info.height).fill(0);
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const idx = (y * info.width + x) * info.channels;
        const a = info.channels === 4 ? data[idx + 3] : 255;
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        if (a > 20 && (r < 245 || g < 245 || b < 245)) {
          rowCounts[y]++;
        }
      }
    }
    
    // Find gap with rowCounts == 0 in middle
    const gaps = [];
    let inGap = false, gapStart = 0;
    for (let y = minY; y <= maxY; y++) {
      if (rowCounts[y] === 0 && !inGap) {
        inGap = true;
        gapStart = y;
      } else if (rowCounts[y] > 0 && inGap) {
        inGap = false;
        gaps.push({ start: gapStart, end: y, height: y - gapStart });
      }
    }
    
    console.log(`\n=== ${item.name} (${info.width}x${info.height}) ===`);
    console.log(`BBox: X: ${minX}-${maxX}, Y: ${minY}-${maxY}`);
    console.log(`Gaps found:`, gaps);
  }
}

analyze();

