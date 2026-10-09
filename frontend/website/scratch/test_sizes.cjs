const sharp = require('sharp');

async function testSizes() {
  const cardW = 380, cardH = 200;
  const bg = { r: 248, g: 250, b: 252, alpha: 255 };

  for (const th of [420, 460, 490]) {
    const snap = sharp('scratch/snap_isolated.png');
    const meta = await snap.metadata();
    const tw = Math.round(meta.width * (th / meta.height));
    const resizedSnap = await snap.resize(tw, th, { fit: 'inside', kernel: 'lanczos3' }).toBuffer();
    const left = Math.round((800 - tw) / 2);
    const top = Math.round((600 - th) / 2);

    const canvas = await sharp({
      create: { width: 800, height: 600, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
    })
      .composite([{ input: resizedSnap, left, top }])
      .png().toBuffer();

    const f1 = await sharp(canvas).resize(cardW - 40, cardH - 40, { fit: 'inside' }).toBuffer();
    const f2 = await sharp('public/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png')
      .resize(cardW - 40, cardH - 40, { fit: 'inside' }).toBuffer();
    const f3 = await sharp('public/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png')
      .resize(cardW - 40, cardH - 40, { fit: 'inside' }).toBuffer();

    const composite = [
      {
        input: await sharp({ create: { width: cardW, height: cardH, channels: 4, background: bg } })
          .composite([{ input: f1, gravity: 'center' }]).png().toBuffer(),
        left: 10, top: 20
      },
      {
        input: await sharp({ create: { width: cardW, height: cardH, channels: 4, background: bg } })
          .composite([{ input: f2, gravity: 'center' }]).png().toBuffer(),
        left: cardW + 20, top: 20
      },
      {
        input: await sharp({ create: { width: cardW, height: cardH, channels: 4, background: bg } })
          .composite([{ input: f3, gravity: 'center' }]).png().toBuffer(),
        left: cardW * 2 + 30, top: 20
      }
    ];

    await sharp({
      create: { width: cardW * 3 + 40, height: cardH + 40, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 255 } }
    })
      .composite(composite)
      .toFile(`scratch/preview_${th}.png`);

    console.log(`Saved scratch/preview_${th}.png`);
  }
}
testSizes();
