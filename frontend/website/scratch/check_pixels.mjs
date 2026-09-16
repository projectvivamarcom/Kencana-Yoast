import sharp from 'sharp';

const files = [
  'public/assets/struktural/Mask-group-3.png',      // 40x60
  'public/assets/struktural/Mask-group-1-1.png',    // 20x20
  'public/assets/struktural/Group-48096966.png',    // 20x40
  'public/assets/struktural/pipa-galvanis-15x35-1.png', // 15x35
  'public/assets/struktural/Mask-group-3-1.png',    // 35x35
  'public/assets/struktural/Mask-group-4.png'       // 40x40
];

async function check() {
  for (const f of files) {
    const { data, info } = await sharp(f).raw().toBuffer({ resolveWithObject: true });
    console.log(`\nChecking ${f} (${info.width}x${info.height}):`);
    
    // Find text: the text is dark letters "Pipa Galvanis ..." where color is around #333 - #555
    // on a white/transparent background.
    // The pipe has metallic texture and KENCANA logo.
    // Let's sample pixel values in the text area:
    // Let's find clusters of dark pixels that form text.
  }
}

check();

