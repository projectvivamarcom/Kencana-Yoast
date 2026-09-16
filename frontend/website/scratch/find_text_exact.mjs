import sharp from 'sharp';

async function findExactText() {
  const checkList = [
    { file: 'public/assets/struktural/pipa-galvanis-15x35-1.png', name: '15x35' },
    { file: 'public/assets/struktural/Mask-group-3-1.png', name: '35x35' },
    { file: 'public/assets/struktural/Mask-group-4.png', name: '40x40' }
  ];

  for (const item of checkList) {
    const { data, info } = await sharp(item.file).raw().toBuffer({ resolveWithObject: true });
    // Text pixels: in these images, text color is roughly r: 60-100, g: 60-100, b: 60-100
    // and surrounded by transparent or white pixels.
    // Let's find dark pixels that are NOT the pipe.
    // In 15x35: text is "Pipa Galvanis 15x35" on the right side.
    console.log(`\n=== ${item.name} ===`);
    // Sample a horizontal line across the image at y=1300 to see where pipe and text are
    for (let y = 1200; y <= 1400; y += 50) {
      let darkXs = [];
      for (let x = 0; x < info.width; x++) {
        const idx = (y * info.width + x) * info.channels;
        const a = info.channels === 4 ? data[idx + 3] : 255;
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        if (a > 50 && r < 120 && g < 120 && b < 120) {
          darkXs.push(x);
        }
      }
      if (darkXs.length > 0) {
        console.log(`y=${y}: dark pixels from x=${Math.min(...darkXs)} to x=${Math.max(...darkXs)} (count=${darkXs.length})`);
      }
    }
  }
}

findExactText();

