import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function cleanCards() {
  console.log('--- Cleaning card-pintu-ruangan.png & card-pintu-kamar-mandi.png ---');

  // 1. Ruangan
  // In card-pintu-ruangan.png (1304x876), door frame right edge is at x=564!
  // Text "Pintu Ruangan" is around x=650 to 860, y=380 to 500.
  // Background color is exactly #F6F6F6 (246, 246, 246).
  // Let's replace any dark pixel (text) where x > 600 with 246, 246, 246!
  const rPath = path.join(projectRoot, 'public/assets/pintu/classic/card-pintu-ruangan.png');
  const rCleanPath = path.join(projectRoot, 'public/assets/pintu/classic/card-pintu-ruangan-clean.png');

  {
    const { data, info } = await sharp(rPath).raw().toBuffer({ resolveWithObject: true });
    // Text is strictly in x: 620 to 900, y: 350 to 530.
    // If pixel is not the background (246, 246, 246), set it to 246, 246, 246.
    for (let y = 350; y <= 530; y++) {
      for (let x = 620; x <= 900; x++) {
        const idx = (y * info.width + x) * info.channels;
        data[idx] = 246;
        data[idx + 1] = 246;
        data[idx + 2] = 246;
        if (info.channels === 4) data[idx + 3] = 255;
      }
    }
    await sharp(data, { raw: info }).png().toFile(rCleanPath);
    console.log('Saved clean card-pintu-ruangan-clean.png');
  }

  // 2. Kamar Mandi
  // In card-pintu-kamar-mandi.png (1304x900)
  // Text "Pintu Kamar Mandi" is around x: 540 to 850, y: 360 to 530.
  const kmPath = path.join(projectRoot, 'public/assets/pintu/classic/card-pintu-kamar-mandi.png');
  const kmCleanPath = path.join(projectRoot, 'public/assets/pintu/classic/card-pintu-kamar-mandi-clean.png');

  {
    const { data, info } = await sharp(kmPath).raw().toBuffer({ resolveWithObject: true });
    for (let y = 350; y <= 550; y++) {
      for (let x = 540; x <= 880; x++) {
        const idx = (y * info.width + x) * info.channels;
        data[idx] = 246;
        data[idx + 1] = 246;
        data[idx + 2] = 246;
        if (info.channels === 4) data[idx + 3] = 255;
      }
    }
    await sharp(data, { raw: info })
      .extract({ left: 0, top: 0, width: 1304, height: 876 })
      .png()
      .toFile(kmCleanPath);
    console.log('Saved clean card-pintu-kamar-mandi-clean.png');
  }

  // 3. Pintu Ruangan HD from R-Calisto.webp (crop off the word "Calisto" at bottom)
  const calistoSrc = path.join(projectRoot, 'public/assets/pintu/R-Calisto.webp');
  const ruanganHdPath = path.join(projectRoot, 'public/assets/img/pintu-ruangan-hd.png');

  {
    // R-Calisto.webp has the door and "Calisto" text at bottom.
    // Let's crop to height - 80px
    const meta = await sharp(calistoSrc).metadata();
    const doorHeight = meta.height - 80;
    const trimmed = await sharp(calistoSrc)
      .extract({ left: 0, top: 0, width: meta.width, height: doorHeight })
      .trim()
      .toBuffer();

    const doorMeta = await sharp(trimmed).metadata();
    const targetH = 900;
    const scale = targetH / doorMeta.height;
    const targetW = Math.round(doorMeta.width * scale);

    const resized = await sharp(trimmed)
      .resize(targetW, targetH, { fit: 'inside' })
      .toBuffer();

    await sharp({
      create: {
        width: 800,
        height: 1000,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
      .composite([{ input: resized, gravity: 'center' }])
      .png({ quality: 100, compressionLevel: 9 })
      .toFile(ruanganHdPath);

    console.log('Saved clean pintu-ruangan-hd.png');
  }
}

cleanCards().catch(console.error);

