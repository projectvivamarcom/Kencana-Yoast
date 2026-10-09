const sharp = require('sharp');

async function createFinalImage() {
  const targetHeight = 420;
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

  console.log({ targetWidth, targetHeight, left, top });

  // Composite onto transparent 800x600 canvas
  await sharp({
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
    .toFile('scratch/candidate_ecosnap_fixing_snap.png');

  console.log('Saved scratch/candidate_ecosnap_fixing_snap.png');
}
createFinalImage();
