import sharp from 'sharp';

async function fix40x40() {
  const img = sharp('public/assets/struktural/Mask-group-4.png');
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  
  for (let y = 1100; y < info.height; y++) {
    // Pipe edge: at y=1100 x=490, at y=1620 x=0. Slope is approx (0 - 490)/(1620 - 1100) = -490/520 = -0.942
    const pipeX = 490 - 0.942 * (y - 1100);
    const eraseStartX = Math.max(0, Math.floor(pipeX + 15));
    for (let x = eraseStartX; x < info.width; x++) {
      const idx = (y * info.width + x) * info.channels;
      data[idx + 3] = 0;
    }
  }
  
  await sharp(data, {
    raw: { width: info.width, height: info.height, channels: info.channels }
  })
  .trim()
  .webp({ quality: 95 })
  .toFile('public/assets/struktural/pipa-cutout-40x40.webp');
  
  console.log('Fixed 40x40');
}

fix40x40();

