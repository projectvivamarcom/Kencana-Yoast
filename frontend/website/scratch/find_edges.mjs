import sharp from 'sharp';

async function findEdges() {
  const images = [
    { file: 'public/assets/struktural/pipa-galvanis-15x35-1.png', name: '15x35' },
    { file: 'public/assets/struktural/Mask-group-3-1.png', name: '35x35' },
    { file: 'public/assets/struktural/Mask-group-4.png', name: '40x40' }
  ];

  for (const item of images) {
    const { data, info } = await sharp(item.file).raw().toBuffer({ resolveWithObject: true });
    console.log(`\n=== Pipe edge for ${item.name} (${info.width}x${info.height}) ===`);
    
    // For y from 900 to info.height-10, find where the pipe's rightmost pixel is.
    // The pipe is lighter / textured, but definitely separated from text by transparent or white pixels!
    for (let y = 800; y < info.height; y += 100) {
      let segments = [];
      let inSegment = false, segStart = 0;
      for (let x = 0; x < info.width; x++) {
        const idx = (y * info.width + x) * info.channels;
        const a = info.channels === 4 ? data[idx + 3] : 255;
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        const isContent = a > 20 && (r < 250 || g < 250 || b < 250);
        if (isContent && !inSegment) {
          inSegment = true;
          segStart = x;
        } else if (!isContent && inSegment) {
          inSegment = false;
          segments.push({ start: segStart, end: x });
        }
      }
      if (inSegment) segments.push({ start: segStart, end: info.width });
      
      console.log(`y=${y}: segments:`, segments.map(s => `[${s.start}-${s.end} w=${s.end-s.start}]`).join(', '));
    }
  }
}

findEdges();

