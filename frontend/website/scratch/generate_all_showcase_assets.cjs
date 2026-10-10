const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function isolateWhiteBackground(inputBuffer, width, height, options = {}) {
  const threshold = options.threshold || 248;
  const visited = new Uint8Array(width * height);
  const queue = [];

  // Seed 4 borders
  for (let x = 0; x < width; x++) {
    queue.push(0 * width + x); visited[0 * width + x] = 1;
    queue.push((height - 1) * width + x); visited[(height - 1) * width + x] = 1;
  }
  for (let y = 0; y < height; y++) {
    queue.push(y * width + 0); visited[y * width + 0] = 1;
    queue.push(y * width + (width - 1)); visited[y * width + (width - 1)] = 1;
  }

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);

    const neighbors = [
      [cx - 1, cy], [cx + 1, cy],
      [cx, cy - 1], [cx, cy + 1]
    ];

    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const idx = ny * width + nx;
        if (!visited[idx]) {
          const pidx = idx * 4;
          const r = inputBuffer[pidx];
          const g = inputBuffer[pidx + 1];
          const b = inputBuffer[pidx + 2];
          const a = inputBuffer[pidx + 3];

          if (a < 30 || (r >= threshold && g >= threshold && b >= threshold)) {
            visited[idx] = 1;
            queue.push(idx);
          }
        }
      }
    }
  }

  // Create output RGBA buffer with smooth anti-aliased edges
  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const pidx = idx * 4;
      const r = inputBuffer[pidx];
      const g = inputBuffer[pidx + 1];
      const b = inputBuffer[pidx + 2];
      const a = inputBuffer[pidx + 3];

      if (visited[idx] || a < 15) {
        out[pidx] = 0;
        out[pidx + 1] = 0;
        out[pidx + 2] = 0;
        out[pidx + 3] = 0;
      } else {
        const neighbors = [
          [x - 1, y], [x + 1, y],
          [x, y - 1], [x, y + 1]
        ];
        const hasVisitedNeighbor = neighbors.some(
          ([nx, ny]) => nx >= 0 && nx < width && ny >= 0 && ny < height && visited[ny * width + nx]
        );

        if (hasVisitedNeighbor && r >= 235 && g >= 235 && b >= 235) {
          const avg = (r + g + b) / 3;
          const alpha = Math.max(30, Math.min(220, Math.round((250 - avg) / 15 * 190 + 30)));
          const darkened = Math.round(avg * 0.90);
          out[pidx] = darkened;
          out[pidx + 1] = darkened;
          out[pidx + 2] = darkened;
          out[pidx + 3] = alpha;
        } else {
          out[pidx] = r;
          out[pidx + 1] = g;
          out[pidx + 2] = b;
          out[pidx + 3] = a;
        }
      }
    }
  }

  return sharp(out, { raw: { width, height, channels: 4 } });
}

function featherHorizontalEdges(buffer, width, height, leftFeather = 0, rightFeather = 0) {
  const out = Buffer.from(buffer);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let factor = 1.0;
      if (leftFeather > 0 && x < leftFeather) {
        factor = x / leftFeather;
      } else if (rightFeather > 0 && x > width - rightFeather) {
        factor = (width - x) / rightFeather;
      }
      if (factor < 1.0) {
        const idx = (y * width + x) * 4;
        out[idx + 3] = Math.round(out[idx + 3] * factor);
      }
    }
  }
  return out;
}

async function generateAll() {
  const baseAtap = 'public/assets/roofing-walling/atap';

  // ==========================================
  // 1. ECOCLIP
  // ==========================================
  const ecoclipSrc = path.join(baseAtap, 'detil-produk-ecoclip.webp');
  console.log('Generating Ecoclip assets...');

  // 1.1 Left: Tampungan Luas (Roof sheet)
  const ecoclipLeftRaw = await sharp(ecoclipSrc)
    .extract({ left: 0, top: 100, width: 1042, height: 480 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const ecoclipLeftIsolated = await isolateWhiteBackground(
    ecoclipLeftRaw.data,
    ecoclipLeftRaw.info.width,
    ecoclipLeftRaw.info.height,
    { threshold: 247 }
  );
  const ecoclipLeftTrimmed = await ecoclipLeftIsolated.trim().toBuffer({ resolveWithObject: true });
  // Feather the open left cut edge gently (30px)
  const ecoclipLeftFeathered = featherHorizontalEdges(
    ecoclipLeftTrimmed.data,
    ecoclipLeftTrimmed.info.width,
    ecoclipLeftTrimmed.info.height,
    30,
    0
  );
  await sharp(ecoclipLeftFeathered, {
    raw: {
      width: ecoclipLeftTrimmed.info.width,
      height: ecoclipLeftTrimmed.info.height,
      channels: 4
    }
  })
    .png({ quality: 95 })
    .toFile(path.join(baseAtap, 'ecoclip-showcase-tampungan-luas.png'));
  console.log('Saved ecoclip-showcase-tampungan-luas.png');

  // 1.2 Top-Right: Sambungan Rapat (Interlocking Seam)
  const ecoclipTrRaw = await sharp(ecoclipSrc)
    .extract({ left: 1150, top: 20, width: 680, height: 380 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const ecoclipTrIsolated = await isolateWhiteBackground(
    ecoclipTrRaw.data,
    ecoclipTrRaw.info.width,
    ecoclipTrRaw.info.height,
    { threshold: 248 }
  );
  const ecoclipTrTrimmed = await ecoclipTrIsolated.trim().toBuffer({ resolveWithObject: true });
  // Feather both left and right edges (35px) for soft fade
  const ecoclipTrFeathered = featherHorizontalEdges(
    ecoclipTrTrimmed.data,
    ecoclipTrTrimmed.info.width,
    ecoclipTrTrimmed.info.height,
    35,
    35
  );
  await sharp(ecoclipTrFeathered, {
    raw: {
      width: ecoclipTrTrimmed.info.width,
      height: ecoclipTrTrimmed.info.height,
      channels: 4
    }
  })
    .png({ quality: 95 })
    .toFile(path.join(baseAtap, 'ecoclip-showcase-sambungan-rapat.png'));
  console.log('Saved ecoclip-showcase-sambungan-rapat.png');

  // 1.3 Bottom-Right: Pengikat Kuat (3D Fixing Strap bracket from Ecoclip Kunci 1)
  // Ecoclip Kunci 1 is 100% transparent high-res render of the fixing strap
  const ecoclipKunciBuffer = await sharp('assets/img/ecoclip/Ecoclip Kunci 1.png')
    .trim()
    .toBuffer();
  // Pad with slight breathing room (15px top/bottom, 25px left/right) on transparent canvas
  const kunciMeta = await sharp(ecoclipKunciBuffer).metadata();
  const targetW = kunciMeta.width + 50;
  const targetH = Math.round(kunciMeta.height * 1.25);
  await sharp({
    create: {
      width: targetW,
      height: targetH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([
      {
        input: ecoclipKunciBuffer,
        left: 25,
        top: Math.round((targetH - kunciMeta.height) / 2)
      }
    ])
    .png({ quality: 95 })
    .toFile(path.join(baseAtap, 'ecoclip-showcase-pengikat-kuat.png'));
  console.log('Saved ecoclip-showcase-pengikat-kuat.png');


  // ==========================================
  // 2. ECOSNAP
  // ==========================================
  const ecosnapSrc = 'public/assets/img/detil-produk-ecosnap.webp';
  console.log('Generating Ecosnap assets...');

  // 2.1 Ecosnap Left: Sheet (Tampungan efisien)
  // Bbox was: { minX: 122, maxX: 938, minY: 221, maxY: 529 }
  const ecosnapSheetRaw = await sharp(ecosnapSrc)
    .extract({ left: 120, top: 215, width: 825, height: 320 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const ecosnapSheetIsolated = await isolateWhiteBackground(
    ecosnapSheetRaw.data,
    ecosnapSheetRaw.info.width,
    ecosnapSheetRaw.info.height,
    { threshold: 247 }
  );
  await ecosnapSheetIsolated
    .trim()
    .png({ quality: 95 })
    .toFile(path.join(baseAtap, 'ecosnap-showcase-tampungan-efisien.png'));
  console.log('Saved ecosnap-showcase-tampungan-efisien.png');

  // 2.2 Ecosnap Top-Right: Seam (Sambungan rapat)
  // Bbox was: { minX: 1088, maxX: 1568, minY: 100, maxY: 321 }
  const ecosnapSeamRaw = await sharp(ecosnapSrc)
    .extract({ left: 1080, top: 95, width: 495, height: 235 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const ecosnapSeamIsolated = await isolateWhiteBackground(
    ecosnapSeamRaw.data,
    ecosnapSeamRaw.info.width,
    ecosnapSeamRaw.info.height,
    { threshold: 248 }
  );
  const ecosnapSeamTrimmed = await ecosnapSeamIsolated.trim().toBuffer({ resolveWithObject: true });
  const ecosnapSeamFeathered = featherHorizontalEdges(
    ecosnapSeamTrimmed.data,
    ecosnapSeamTrimmed.info.width,
    ecosnapSeamTrimmed.info.height,
    30,
    30
  );
  await sharp(ecosnapSeamFeathered, {
    raw: {
      width: ecosnapSeamTrimmed.info.width,
      height: ecosnapSeamTrimmed.info.height,
      channels: 4
    }
  })
    .png({ quality: 95 })
    .toFile(path.join(baseAtap, 'ecosnap-showcase-sambungan-rapat.png'));
  console.log('Saved ecosnap-showcase-sambungan-rapat.png');

  // 2.3 Ecosnap Bottom-Right: Bracket (Pengikat kuat)
  // Bbox was: { minX: 1527, maxX: 1801, minY: 467, maxY: 768 }
  const ecosnapBracketRaw = await sharp(ecosnapSrc)
    .extract({ left: 1520, top: 460, width: 290, height: 315 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const ecosnapBracketIsolated = await isolateWhiteBackground(
    ecosnapBracketRaw.data,
    ecosnapBracketRaw.info.width,
    ecosnapBracketRaw.info.height,
    { threshold: 247 }
  );
  await ecosnapBracketIsolated
    .trim()
    .png({ quality: 95 })
    .toFile(path.join(baseAtap, 'ecosnap-showcase-pengikat-kuat.png'));
  console.log('Saved ecosnap-showcase-pengikat-kuat.png');

  console.log('All showcase assets generated successfully!');
}

generateAll();

