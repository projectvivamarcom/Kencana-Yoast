const sharp = require('sharp');

async function testSideBySide() {
  // Card dimensions in the UI: width ~380, height ~180 for image area
  const cardW = 380, cardH = 200;
  const bg = { r: 248, g: 250, b: 252, alpha: 255 }; // slate-50

  const f1 = await sharp('scratch/candidate_ecosnap_fixing_snap.png')
    .resize(cardW - 40, cardH - 40, { fit: 'inside' })
    .toBuffer();
  const f2 = await sharp('public/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png')
    .resize(cardW - 40, cardH - 40, { fit: 'inside' })
    .toBuffer();
  const f3 = await sharp('public/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png')
    .resize(cardW - 40, cardH - 40, { fit: 'inside' })
    .toBuffer();

  const totalW = cardW * 3 + 40;
  const totalH = cardH + 40;

  // Render 3 simulated card boxes
  const composite = [
    // card 1
    {
      input: await sharp({ create: { width: cardW, height: cardH, channels: 4, background: bg } })
        .composite([{ input: f1, gravity: 'center' }])
        .png().toBuffer(),
      left: 10,
      top: 20
    },
    // card 2
    {
      input: await sharp({ create: { width: cardW, height: cardH, channels: 4, background: bg } })
        .composite([{ input: f2, gravity: 'center' }])
        .png().toBuffer(),
      left: cardW + 20,
      top: 20
    },
    // card 3
    {
      input: await sharp({ create: { width: cardW, height: cardH, channels: 4, background: bg } })
        .composite([{ input: f3, gravity: 'center' }])
        .png().toBuffer(),
      left: cardW * 2 + 30,
      top: 20
    }
  ];

  await sharp({
    create: { width: totalW, height: totalH, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 255 } }
  })
    .composite(composite)
    .toFile('scratch/preview_side_by_side.png');

  console.log('Saved scratch/preview_side_by_side.png');
}
testSideBySide();
