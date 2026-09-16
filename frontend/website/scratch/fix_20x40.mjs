import sharp from 'sharp';

async function fix20x40() {
  const img = sharp('public/assets/struktural/Group-48096966.png');
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  
  for (let y = 280; y < info.height; y++) {
    if (y >= 350) {
      // erase all pixels below pipe
      for (let x = 0; x < info.width; x++) {
        const idx = (y * info.width + x) * info.channels;
        data[idx + 3] = 0;
      }
    } else {
      // pipeLeft edge is 184 + 1.91 * (y - 280)
      const pipeLeft = 184 + 1.91 * (y - 280);
      const eraseEndX = Math.min(info.width, Math.floor(pipeLeft - 5));
      for (let x = 0; x < eraseEndX; x++) {
        const idx = (y * info.width + x) * info.channels;
        data[idx + 3] = 0;
      }
    }
  }
  
  await sharp(data, {
    raw: { width: info.width, height: info.height, channels: info.channels }
  })
  .trim()
  .webp({ quality: 95 })
  .toFile('public/assets/struktural/pipa-cutout-20x40.webp');
  
  console.log('Fixed 20x40');
}

fix20x40();

