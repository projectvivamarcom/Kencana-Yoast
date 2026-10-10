const sharp = require('sharp');
const path = require('path');

async function testCandidate(imagePath) {
  const meta = await sharp(imagePath).metadata();
  console.log(`\n=== Testing ${path.basename(imagePath)} (${meta.width}x${meta.height}, ${meta.channels}ch) ===`);
  const raw = await sharp(imagePath).raw().toBuffer({ resolveWithObject: true });
  const data = raw.data;
  
  // check top-left, top-right, bottom-left, bottom-right corners
  const corners = [
    { name: 'TL', x: 5, y: 5 },
    { name: 'TR', x: meta.width - 5, y: 5 },
    { name: 'BL', x: 5, y: meta.height - 5 },
    { name: 'BR', x: meta.width - 5, y: meta.height - 5 },
  ];
  for (const c of corners) {
    const idx = (c.y * meta.width + c.x) * meta.channels;
    console.log(`  Corner ${c.name}: R=${data[idx]} G=${data[idx+1]} B=${data[idx+2]}`);
  }
}

async function run() {
  await testCandidate(path.join(__dirname, 'raw_feature_images/nok-genteng.png'));
  await testCandidate(path.join(__dirname, 'container_787_images/nokcropping.png'));
  await testCandidate(path.join(__dirname, 'candidates/gambar-nok-cropping.jpg'));
  await testCandidate(path.join(__dirname, 'container_787_images/nok-atap-standart.jpg'));
  await testCandidate(path.join(__dirname, 'candidates/Group-48096751-2-1-1-scaled.jpg'));
  await testCandidate(path.join(__dirname, 'candidates/Group-48096751-1-scaled.jpg'));
  await testCandidate(path.join(__dirname, 'candidates/Group-48096751-1-1-scaled.jpg'));
  await testCandidate(path.join(__dirname, 'candidates/Group-48096751-2-1-scaled.jpg'));
  await testCandidate(path.join(__dirname, 'candidates/Group-48096752-scaled.png'));
  await testCandidate(path.join(__dirname, 'candidates/turbin-ventilator.png'));
}

run();
