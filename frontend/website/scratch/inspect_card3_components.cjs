const sharp = require('sharp');

async function inspectCard3(filePath, name) {
  console.log(`\n================== ${name.toUpperCase()} Card 3 ==================`);
  const { data, info } = await sharp(filePath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // Let's find connected components in Card 3: x=[1150, 1920], y=[400, 819]
  // We want to see the text component vs the product component
  const cardWidth = 1920 - 1150;
  const cardHeight = 819 - 400;

  const isFg = (cx, cy) => {
    const x = cx + 1150;
    const y = cy + 400;
    const idx = (y * width + x) * 4;
    return data[idx+3] > 20 && (data[idx] < 240 || data[idx+1] < 240 || data[idx+2] < 240);
  };

  const visited = new Uint8Array(cardWidth * cardHeight);
  const components = [];

  for (let cy = 0; cy < cardHeight; cy++) {
    for (let cx = 0; cx < cardWidth; cx++) {
      const idx = cy * cardWidth + cx;
      if (isFg(cx, cy) && !visited[idx]) {
        let minX = cx, maxX = cx, minY = cy, maxY = cy, count = 0;
        const queue = [idx];
        visited[idx] = 1;
        let qHead = 0;
        while (qHead < queue.length) {
          const curr = queue[qHead++];
          count++;
          const curX = curr % cardWidth;
          const curY = Math.floor(curr / cardWidth);
          if (curX < minX) minX = curX;
          if (curX > maxX) maxX = curX;
          if (curY < minY) minY = curY;
          if (curY > maxY) maxY = curY;

          const neighbors = [
            [curX - 1, curY], [curX + 1, curY],
            [curX, curY - 1], [curX, curY + 1]
          ];
          for (const [nx, ny] of neighbors) {
            if (nx >= 0 && nx < cardWidth && ny >= 0 && ny < cardHeight) {
              const nidx = ny * cardWidth + nx;
              if (isFg(nx, ny) && !visited[nidx]) {
                visited[nidx] = 1;
                queue.push(nidx);
              }
            }
          }
        }
        components.push({
          count,
          minX: minX + 1150, maxX: maxX + 1150,
          minY: minY + 400, maxY: maxY + 400
        });
      }
    }
  }

  // Sort components by pixel count descending
  components.sort((a, b) => b.count - a.count);
  console.log(`Found ${components.length} components:`);
  for (const c of components.slice(0, 10)) {
    console.log(`  size=${c.count}, x=[${c.minX}, ${c.maxX}], y=[${c.minY}, ${c.maxY}]`);
  }
}

async function run() {
  for (const name of ['cakra', 'klasik', 'tora-tora']) {
    await inspectCard3(`public/assets/img/detil-produk-genteng-${name}.webp`, name);
  }
}

run();

