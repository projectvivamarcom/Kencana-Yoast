const sharp = require('sharp');

async function inspectCardRegions(filePath, name) {
  console.log(`\n================== ${name.toUpperCase()} ==================`);
  const { data, info } = await sharp(filePath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // Let's analyze pixel density across rows and cols
  // In Card 1: where does the sheet end and where does the text begin?
  // Let's check row by row in x=[100, 960], y=[200, 650]
  for (let y = 500; y <= 645; y += 10) {
    let count = 0;
    for (let x = 100; x < 960; x++) {
      const idx = (y * width + x) * 4;
      if (data[idx+3] > 20 && (data[idx] < 240 || data[idx+1] < 240 || data[idx+2] < 240)) count++;
    }
    console.log(`Card 1 Row y=${y}: fg count=${count}`);
  }

  // In Card 2: where does the text end and where does the seam image begin?
  // x=[1150, 1850], y=[100, 300]
  console.log(`--- Card 2 Rows ---`);
  for (let y = 100; y <= 290; y += 10) {
    let count = 0;
    for (let x = 1150; x < 1850; x++) {
      const idx = (y * width + x) * 4;
      if (data[idx+3] > 20 && (data[idx] < 240 || data[idx+1] < 240 || data[idx+2] < 240)) count++;
    }
    console.log(`Card 2 Row y=${y}: fg count=${count}`);
  }

  // In Card 3: where does the text end and where does the slope image begin?
  // y=[420, 800], x=[1160, 1920]
  console.log(`--- Card 3 Columns ---`);
  for (let x = 1160; x <= 1500; x += 25) {
    let count = 0;
    for (let y = 420; y < 800; y++) {
      const idx = (y * width + x) * 4;
      if (data[idx+3] > 20 && (data[idx] < 240 || data[idx+1] < 240 || data[idx+2] < 240)) count++;
    }
    console.log(`Card 3 Col x=${x}: fg count=${count}`);
  }
}

async function run() {
  for (const name of ['cakra', 'klasik', 'tora-tora']) {
    await inspectCardRegions(`public/assets/img/detil-produk-genteng-${name}.webp`, name);
  }
}

run();

