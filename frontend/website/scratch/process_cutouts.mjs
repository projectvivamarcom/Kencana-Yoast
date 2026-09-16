import sharp from 'sharp';

const configs = [
  {
    src: 'public/assets/struktural/Mask-group-3.png',
    out: 'public/assets/struktural/pipa-cutout-40x60.webp',
    // 40x60: pipe is at top (ends at y=1044), text is below y=1315
    eraseRects: [{ x: 0, y: 1100, w: 1320, h: 900 }]
  },
  {
    src: 'public/assets/struktural/Mask-group-1-1.png',
    out: 'public/assets/struktural/pipa-cutout-20x20.webp',
    // 20x20: pipe is diagonal from top-left (x=0-2047, y=71-1541), text is at bottom-left (x: 0-1100, y: 1200-1600)
    // Wait, let's verify where the pipe is at bottom-left in 20x20:
    // in 20x20, let's check segment data
    eraseRects: [{ x: 0, y: 1250, w: 1100, h: 700 }]
  },
  {
    src: 'public/assets/struktural/Group-48096966.png',
    out: 'public/assets/struktural/pipa-cutout-20x40.webp',
    // 20x40: 430x492, text at bottom-left
    eraseRects: [{ x: 0, y: 300, w: 250, h: 200 }]
  },
  {
    src: 'public/assets/struktural/pipa-galvanis-15x35-1.png',
    out: 'public/assets/struktural/pipa-cutout-15x35.webp',
    // 15x35: pipe is at left (never exceeds x=1520), text is at x >= 1540
    eraseRects: [{ x: 1530, y: 1150, w: 900, h: 500 }]
  },
  {
    src: 'public/assets/struktural/Mask-group-3-1.png',
    out: 'public/assets/struktural/pipa-cutout-35x35.webp',
    // 35x35: pipe at y >= 1100 is x < 800, text is x >= 850
    eraseRects: [{ x: 800, y: 1150, w: 920, h: 500 }]
  },
  {
    src: 'public/assets/struktural/Mask-group-4.png',
    out: 'public/assets/struktural/pipa-cutout-40x40.webp',
    // 40x40: pipe at y >= 1150 is x < 420, text is x >= 450
    eraseRects: [{ x: 430, y: 1150, w: 890, h: 500 }]
  }
];

// Let's also check 20x20 segments to ensure 20x20 pipe isn't clipped
async function check20x20() {
  const { data, info } = await sharp('public/assets/struktural/Mask-group-1-1.png').raw().toBuffer({ resolveWithObject: true });
  for (let y = 1200; y < 1600; y += 100) {
    let segs = [];
    let inSeg = false, s = 0;
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * info.channels;
      const isC = data[idx+3] > 20 && (data[idx] < 250 || data[idx+1] < 250 || data[idx+2] < 250);
      if (isC && !inSeg) { inSeg = true; s = x; }
      else if (!isC && inSeg) { inSeg = false; segs.push([s, x]); }
    }
    console.log(`20x20 y=${y}:`, segs);
  }
}

async function run() {
  await check20x20();
  
  for (const c of configs) {
    const img = sharp(c.src);
    const meta = await img.metadata();
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    
    for (const rect of c.eraseRects) {
      for (let y = rect.y; y < Math.min(info.height, rect.y + rect.h); y++) {
        for (let x = rect.x; x < Math.min(info.width, rect.x + rect.w); x++) {
          const idx = (y * info.width + x) * info.channels;
          if (info.channels === 4) {
            data[idx + 3] = 0;
          }
        }
      }
    }
    
    await sharp(data, {
      raw: {
        width: info.width,
        height: info.height,
        channels: info.channels
      }
    })
    .trim()
    .webp({ quality: 95 })
    .toFile(c.out);
    
    const outMeta = await sharp(c.out).metadata();
    console.log(`Saved: ${c.out} (${outMeta.width}x${outMeta.height})`);
  }
}

run();

