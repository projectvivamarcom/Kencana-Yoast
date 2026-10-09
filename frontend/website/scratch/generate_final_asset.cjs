const sharp = require('sharp');
const fs = require('fs');

async function main() {
  const targetHeight = 490;
  const snap = sharp('scratch/snap_isolated.png');
  const meta = await snap.metadata();
  const targetWidth = Math.round(meta.width * (targetHeight / meta.height));

  const resizedSnap = await snap
    .resize(targetWidth, targetHeight, {
      fit: 'inside',
      kernel: 'lanczos3'
    })
    .toBuffer();

  const left = Math.round((800 - targetWidth) / 2);
  const top = Math.round((600 - targetHeight) / 2);

  console.log('Generating 800x600 transparent asset:', { targetWidth, targetHeight, left, top });

  const finalBuffer = await sharp({
    create: {
      width: 800,
      height: 600,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([
      {
        input: resizedSnap,
        left: left,
        top: top
      }
    ])
    .png({ quality: 95, compressionLevel: 8 })
    .toBuffer();

  const paths = [
    'public/assets/roofing-walling/atap/ecosnap-fixing-snap-clean.png',
    '.output/public/assets/roofing-walling/atap/ecosnap-fixing-snap-clean.png'
  ];

  for (const p of paths) {
    if (fs.existsSync(require('path').dirname(p))) {
      fs.writeFileSync(p, finalBuffer);
      console.log('Updated:', p);
    }
  }
}

main();
