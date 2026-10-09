const sharp = require('sharp');

async function processImage() {
  const img = sharp('scratch/snap_crop.png');
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;

  // Flood fill from borders to identify all background pixels
  const visited = new Uint8Array(w * h);
  const queue = [];

  // Seed borders
  for (let x = 0; x < w; x++) {
    queue.push(0 * w + x); visited[0 * w + x] = 1;
    queue.push((h - 1) * w + x); visited[(h - 1) * w + x] = 1;
  }
  for (let y = 0; y < h; y++) {
    queue.push(y * w + 0); visited[y * w + 0] = 1;
    queue.push(y * w + (w - 1)); visited[y * w + (w - 1)] = 1;
  }

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = Math.floor(curr / w);
    const neighbors = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const idx = ny * w + nx;
        if (!visited[idx]) {
          const pidx = idx * 4;
          const r = data[pidx], g = data[pidx + 1], b = data[pidx + 2];
          // Any pixel connected to outside with r,g,b >= 250 is background
          if (r >= 250 && g >= 250 && b >= 250) {
            visited[idx] = 1;
            queue.push(idx);
          }
        }
      }
    }
  }

  // Create RGBA output
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const pidx = idx * 4;
      const r = data[pidx], g = data[pidx + 1], b = data[pidx + 2];

      if (visited[idx]) {
        // Pure background
        out[pidx] = 0;
        out[pidx + 1] = 0;
        out[pidx + 2] = 0;
        out[pidx + 3] = 0;
      } else {
        // Check if this pixel has a visited neighbor (i.e. It's on the edge)
        const neighbors = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
        const isEdge = neighbors.some(([nx, ny]) => nx >= 0 && nx < w && ny >= 0 && ny < h && visited[ny * w + nx]);

        if (isEdge && r >= 235 && g >= 235 && b >= 235) {
          // Soft anti-aliased edge: scale alpha and remove white tint
          // If r = 244, alpha ~ 0.5, darken slightly so it blends smoothly without white fringe
          const avg = (r + g + b) / 3;
          // Map 235..250 to alpha 200..60
          const alpha = Math.max(40, Math.min(220, Math.round((250 - avg) / 15 * 160 + 60)));
          const darkened = Math.round(avg * 0.85); // Remove white fringe
          out[pidx] = darkened;
          out[pidx + 1] = darkened;
          out[pidx + 2] = darkened;
          out[pidx + 3] = alpha;
        } else {
          out[pidx] = r;
          out[pidx + 1] = g;
          out[pidx + 2] = b;
          out[pidx + 3] = 255;
        }
      }
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .trim()
    .toFile('scratch/snap_isolated.png');

  console.log('Saved scratch/snap_isolated.png');
}
processImage();
