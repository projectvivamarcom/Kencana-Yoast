import sharp from 'sharp';

const items = [
  { file: 'Group-48097049.png', name: 'talang_saluran', h: 280 },
  { file: 'Group-48097050.png', name: 'talang_downpipe', h: 280 },
  { file: 'Group-48097051.png', name: 'talang_support_downpipe', h: 280 },
  { file: 'Group-48097052.png', name: 'talang_elbow', h: 280 },
  { file: 'Group-48097053.png', name: 'talang_hanger', h: 280 },
  { file: 'Group-48097054.png', name: 'talang_endcap', h: 280 },
];

async function run() {
  for (const item of items) {
    const src = `public/assets/pendukung/${item.file}`;
    const meta = await sharp(src).metadata();
    const dest = `public/assets/pendukung/${item.name}.webp`;
    await sharp(src)
      .extract({ left: 0, top: 0, width: meta.width, height: item.h })
      .webp({ quality: 95 })
      .toFile(dest);
    console.log(`Successfully generated: ${dest}`);
  }
}

run();

