import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function processPipaVariants() {
  console.log('--- Processing Pipa Galvanis 6 Variants with Exact Bounding Box ---');
  const variants = [
    { file: 'pipa-cutout-40x60.webp', out: 'pipa-clean-40x60.png' },
    { file: 'pipa-cutout-20x20.webp', out: 'pipa-clean-20x20.png' },
    { file: 'pipa-cutout-20x40.webp', out: 'pipa-clean-20x40.png' },
    { file: 'pipa-cutout-15x35.webp', out: 'pipa-clean-15x35.png' },
    { file: 'pipa-cutout-35x35.webp', out: 'pipa-clean-35x35.png' },
    { file: 'pipa-cutout-40x40.webp', out: 'pipa-clean-40x40.png' }
  ];

  const targetWidth = 800;
  const targetHeight = 600;

  for (const v of variants) {
    const inputPath = path.join(projectRoot, 'public/assets/struktural', v.file);
    const outputPath = path.join(projectRoot, 'public/assets/struktural', v.out);

    if (!fs.existsSync(inputPath)) {
      console.warn(`File not found: ${inputPath}`);
      continue;
    }

    const { data, info } = await sharp(inputPath).raw().toBuffer({ resolveWithObject: true });
    let minX = info.width, maxX = 0, minY = info.height, maxY = 0;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const idx = (y * info.width + x) * info.channels;
        const alpha = info.channels === 4 ? data[idx + 3] : 255;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        // Meaningful pixel (not transparent, not near-white background)
        if (alpha > 30 && !(r > 248 && g > 248 && b > 248)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    // Add tiny 10px safety padding
    minX = Math.max(0, minX - 10);
    minY = Math.max(0, minY - 10);
    maxX = Math.min(info.width, maxX + 10);
    maxY = Math.min(info.height, maxY + 10);

    const cropW = maxX - minX;
    const cropH = maxY - minY;

    // Scale to fit inside 680x480 (centered in 800x600)
    const maxW = 680;
    const maxH = 480;
    const scale = Math.min(maxW / cropW, maxH / cropH);
    const resizeW = Math.round(cropW * scale);
    const resizeH = Math.round(cropH * scale);

    const croppedBuffer = await sharp(inputPath)
      .extract({ left: minX, top: minY, width: cropW, height: cropH })
      .resize(resizeW, resizeH, { fit: 'inside' })
      .toBuffer();

    await sharp({
      create: {
        width: targetWidth,
        height: targetHeight,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
      .composite([
        {
          input: croppedBuffer,
          gravity: 'center'
        }
      ])
      .png({ quality: 100, compressionLevel: 9 })
      .toFile(outputPath);

    console.log(`Created: ${v.out} (${cropW}x${cropH} -> scaled to ${resizeW}x${resizeH} centered in ${targetWidth}x${targetHeight})`);
  }
}

async function run() {
  await processPipaVariants();
  console.log('Done optimizing pipa variants!');
}

run().catch(console.error);

