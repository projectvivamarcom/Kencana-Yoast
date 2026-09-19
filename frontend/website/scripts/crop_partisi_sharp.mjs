import sharp from 'sharp';
import path from 'path';

const baseDir = path.resolve('public/assets/struktural');

async function cropImages() {
  // 1. Metal stud anatomy 1 (left side of anatomy-metal-stud-tahan-api.png)
  // Image size of anatomy-metal-stud-tahan-api.png:
  const metaMS = await sharp(path.join(baseDir, 'anatomy-metal-stud-tahan-api.png')).metadata();
  console.log('Metal stud composite size:', metaMS.width, 'x', metaMS.height);

  // Left part: end view with utility hole
  await sharp(path.join(baseDir, 'anatomy-metal-stud-tahan-api.png'))
    .extract({
      left: 0,
      top: 0,
      width: Math.floor(metaMS.width * 0.45),
      height: metaMS.height
    })
    .trim()
    .toFile(path.join(baseDir, 'part-metal-stud-tahanapi.png'));
  console.log('Saved part-metal-stud-tahanapi.png');

  // Right part: top view with utility hole
  await sharp(path.join(baseDir, 'anatomy-metal-stud-tahan-api.png'))
    .extract({
      left: Math.floor(metaMS.width * 0.7),
      top: 0,
      width: Math.floor(metaMS.width * 0.3),
      height: Math.floor(metaMS.height * 0.6)
    })
    .trim()
    .toFile(path.join(baseDir, 'part-metal-stud-ringan.png'));
  console.log('Saved part-metal-stud-ringan.png');

  // 2. U-Runner anatomy
  const metaUR = await sharp(path.join(baseDir, 'anatomy-u-runner-ringan.png')).metadata();
  console.log('U-runner composite size:', metaUR.width, 'x', metaUR.height);

  // Left part: front view with ribs
  await sharp(path.join(baseDir, 'anatomy-u-runner-ringan.png'))
    .extract({
      left: 0,
      top: 0,
      width: Math.floor(metaUR.width * 0.45),
      height: metaUR.height
    })
    .trim()
    .toFile(path.join(baseDir, 'part-u-runner-tahanapi.png'));
  console.log('Saved part-u-runner-tahanapi.png');

  // Right part: corner view
  await sharp(path.join(baseDir, 'anatomy-u-runner-ringan.png'))
    .extract({
      left: Math.floor(metaUR.width * 0.75),
      top: 0,
      width: Math.floor(metaUR.width * 0.25),
      height: Math.floor(metaUR.height * 0.6)
    })
    .trim()
    .toFile(path.join(baseDir, 'part-u-runner-ringan.png'));
  console.log('Saved part-u-runner-ringan.png');

  // Center perspective of U-Runner
  await sharp(path.join(baseDir, 'anatomy-u-runner-tahan-api.png'))
    .trim()
    .toFile(path.join(baseDir, 'part-u-runner-dudukan.png'));
  console.log('Saved part-u-runner-dudukan.png');

  console.log('All crops finished!');
}

cropImages().catch(console.error);

