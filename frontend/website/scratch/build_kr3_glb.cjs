const fs = require('fs');
const path = require('path');

// Shims for Three.js GLTFExporter in Node
global.self = global;
class MockFileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = buf;
      if (this.onloadend) this.onloadend();
    });
  }
}
global.FileReader = MockFileReader;

const THREE = require('../node_modules/three');
const { GLTFExporter } = require('../node_modules/three/examples/jsm/exporters/GLTFExporter.js');

// High-precision profile matching the user's reference image:
// - 3 Major trapezoidal crests (Left -0.380, Center 0.0, Right +0.380) with stepped crest cap
// - 2 Fluted stiffener ribs in each valley (total 4)
// - Thin sheet metal (0.6 mm thickness) with open hollow underside (no solid end caps)
// - Length along Z: 0.38 m (matching the 2:1 width-to-depth aspect ratio in the photo)
// - Clean Zinium silver-white metallic PBR finish matching the studio product render

function generateCrossSection() {
  const points = [];
  function addPoint(x, y) {
    points.push(new THREE.Vector2(x, y));
  }

  function addMajorCrest(centerX) {
    const height = 0.030;
    const stepHeight = 0.025;
    const baseHalfW = 0.036;
    const stepHalfW = 0.016;
    const topHalfW = 0.010;

    const xBaseLeft = centerX - baseHalfW;
    const xBaseRight = centerX + baseHalfW;

    // Left base blend
    addPoint(xBaseLeft - 0.003, 0.000);
    addPoint(xBaseLeft, 0.001);
    addPoint(xBaseLeft + 0.003, 0.003);

    // Main left slope up to step
    addPoint(centerX - stepHalfW - 0.003, stepHeight - 0.001);
    addPoint(centerX - stepHalfW, stepHeight);

    // Inward step transition
    addPoint(centerX - topHalfW - 0.002, stepHeight + 0.001);
    addPoint(centerX - topHalfW, height);

    // Peak top flat
    addPoint(centerX, height);
    addPoint(centerX + topHalfW, height);

    // Inward step transition right
    addPoint(centerX + topHalfW + 0.002, stepHeight + 0.001);
    addPoint(centerX + stepHalfW, stepHeight);
    addPoint(centerX + stepHalfW + 0.003, stepHeight - 0.001);

    // Main right slope down to base
    addPoint(xBaseRight - 0.003, 0.003);
    addPoint(xBaseRight, 0.001);
    addPoint(xBaseRight + 0.003, 0.000);
  }

  function addStiffenerRib(centerX) {
    const height = 0.0028;
    const baseHalfW = 0.011;
    const topHalfW = 0.005;

    addPoint(centerX - baseHalfW - 0.002, 0.000);
    addPoint(centerX - baseHalfW, 0.0005);
    addPoint(centerX - topHalfW, height);
    addPoint(centerX, height + 0.0002);
    addPoint(centerX + topHalfW, height);
    addPoint(centerX + baseHalfW, 0.0005);
    addPoint(centerX + baseHalfW + 0.002, 0.000);
  }

  // 1. Left Edge Overlap Lip
  const leftCrestX = -0.380;
  addPoint(-0.422, -0.005); // overlap lip turn down
  addPoint(-0.418, -0.001);
  addPoint(-0.412, 0.003);
  addPoint(leftCrestX - 0.018, 0.024);
  addPoint(leftCrestX - 0.016, 0.025);
  addPoint(leftCrestX - 0.010, 0.030);
  addPoint(leftCrestX, 0.030); // Top of Rib 1
  addPoint(leftCrestX + 0.010, 0.030);
  addPoint(leftCrestX + 0.016, 0.025);
  addPoint(leftCrestX + 0.018, 0.024);
  addPoint(leftCrestX + 0.034, 0.003);
  addPoint(leftCrestX + 0.037, 0.000);

  // Valley 1: from ~ -0.343 to -0.036. Contains 2 stiffeners at -0.245 and -0.135
  addPoint(-0.290, 0.000);
  addStiffenerRib(-0.245); // Stiffener 1
  addPoint(-0.190, 0.000); // Valley center flat
  addStiffenerRib(-0.135); // Stiffener 2
  addPoint(-0.060, 0.000);

  // 2. Center Crest (Rib 2 at x = 0)
  addMajorCrest(0.000);

  // Valley 2: from +0.036 to +0.343. Contains 2 stiffeners at +0.135 and +0.245
  addPoint(0.060, 0.000);
  addStiffenerRib(0.135);  // Stiffener 3
  addPoint(0.190, 0.000);  // Valley center flat
  addStiffenerRib(0.245);  // Stiffener 4
  addPoint(0.290, 0.000);

  // 3. Right Crest (Rib 3 at x = +0.380)
  const rightCrestX = 0.380;
  addPoint(rightCrestX - 0.037, 0.000);
  addPoint(rightCrestX - 0.034, 0.003);
  addPoint(rightCrestX - 0.018, 0.024);
  addPoint(rightCrestX - 0.016, 0.025);
  addPoint(rightCrestX - 0.010, 0.030);
  addPoint(rightCrestX, 0.030); // Top of Rib 3
  addPoint(rightCrestX + 0.010, 0.030);
  addPoint(rightCrestX + 0.016, 0.025);
  addPoint(rightCrestX + 0.018, 0.024);

  // Right Edge Underlap
  addPoint(rightCrestX + 0.034, 0.003);
  addPoint(rightCrestX + 0.037, 0.000);
  addPoint(0.424, 0.000);
  addPoint(0.428, 0.004); // Underlap anti-capillary lip

  return points;
}

function buildSheetGeometry() {
  const topPts = generateCrossSection();
  const N = topPts.length;
  const thickness = 0.0006; // 0.6 mm sheet metal thickness
  const lengthZ = 0.380;    // 380 mm depth matching photo aspect ratio
  const zSegments = 24;

  // Compute normals for bottom points offset
  const bottomPts = [];
  for (let i = 0; i < N; i++) {
    let dx, dy;
    if (i === 0) {
      dx = topPts[1].x - topPts[0].x;
      dy = topPts[1].y - topPts[0].y;
    } else if (i === N - 1) {
      dx = topPts[N - 1].x - topPts[N - 2].x;
      dy = topPts[N - 1].y - topPts[N - 2].y;
    } else {
      dx = topPts[i + 1].x - topPts[i - 1].x;
      dy = topPts[i + 1].y - topPts[i - 1].y;
    }
    const len = Math.sqrt(dx * dx + dy * dy);
    const nx = -dy / len;
    const ny = dx / len;
    bottomPts.push(new THREE.Vector2(topPts[i].x - nx * thickness, topPts[i].y - ny * thickness));
  }

  const positions = [];
  const uvs = [];
  const indices = [];

  const zMin = -lengthZ / 2;
  const zMax = lengthZ / 2;
  const dz = lengthZ / zSegments;

  let vertexCount = 0;

  function addQuad(p0, p1, p2, p3, uv0, uv1, uv2, uv3) {
    const i0 = vertexCount;
    const i1 = vertexCount + 1;
    const i2 = vertexCount + 2;
    const i3 = vertexCount + 3;

    positions.push(p0.x, p0.y, p0.z);
    positions.push(p1.x, p1.y, p1.z);
    positions.push(p2.x, p2.y, p2.z);
    positions.push(p3.x, p3.y, p3.z);

    uvs.push(uv0.u, uv0.v);
    uvs.push(uv1.u, uv1.v);
    uvs.push(uv2.u, uv2.v);
    uvs.push(uv3.u, uv3.v);

    indices.push(i0, i1, i2);
    indices.push(i0, i2, i3);
    vertexCount += 4;
  }

  const xMin = topPts[0].x;
  const xMax = topPts[N - 1].x;
  const totalW = xMax - xMin;

  // 1. Top Surface
  for (let zIdx = 0; zIdx < zSegments; zIdx++) {
    const z0 = zMin + zIdx * dz;
    const z1 = z0 + dz;
    const v0 = (z0 - zMin) / lengthZ * 4;
    const v1 = (z1 - zMin) / lengthZ * 4;

    for (let i = 0; i < N - 1; i++) {
      const pA = topPts[i];
      const pB = topPts[i + 1];
      const u0 = (pA.x - xMin) / totalW * 6;
      const u1 = (pB.x - xMin) / totalW * 6;

      addQuad(
        new THREE.Vector3(pA.x, pA.y, z0),
        new THREE.Vector3(pA.x, pA.y, z1),
        new THREE.Vector3(pB.x, pB.y, z1),
        new THREE.Vector3(pB.x, pB.y, z0),
        { u: u0, v: v0 },
        { u: u0, v: v1 },
        { u: u1, v: v1 },
        { u: u1, v: v0 }
      );
    }
  }

  // 2. Bottom Surface (Hollow underside, completely open under crests)
  for (let zIdx = 0; zIdx < zSegments; zIdx++) {
    const z0 = zMin + zIdx * dz;
    const z1 = z0 + dz;
    const v0 = (z0 - zMin) / lengthZ * 4;
    const v1 = (z1 - zMin) / lengthZ * 4;

    for (let i = 0; i < N - 1; i++) {
      const qA = bottomPts[i];
      const qB = bottomPts[i + 1];
      const u0 = (qA.x - xMin) / totalW * 6;
      const u1 = (qB.x - xMin) / totalW * 6;

      addQuad(
        new THREE.Vector3(qB.x, qB.y, z0),
        new THREE.Vector3(qB.x, qB.y, z1),
        new THREE.Vector3(qA.x, qA.y, z1),
        new THREE.Vector3(qA.x, qA.y, z0),
        { u: u1, v: v0 },
        { u: u1, v: v1 },
        { u: u0, v: v1 },
        { u: u0, v: v0 }
      );
    }
  }

  // 3. Left Edge Rim (thin 0.6mm thickness)
  for (let zIdx = 0; zIdx < zSegments; zIdx++) {
    const z0 = zMin + zIdx * dz;
    const z1 = z0 + dz;
    const pA = topPts[0];
    const qA = bottomPts[0];
    addQuad(
      new THREE.Vector3(qA.x, qA.y, z0),
      new THREE.Vector3(qA.x, qA.y, z1),
      new THREE.Vector3(pA.x, pA.y, z1),
      new THREE.Vector3(pA.x, pA.y, z0),
      { u: 0, v: 0 }, { u: 0, v: 1 }, { u: 0.1, v: 1 }, { u: 0.1, v: 0 }
    );
  }

  // 4. Right Edge Rim (thin 0.6mm thickness)
  for (let zIdx = 0; zIdx < zSegments; zIdx++) {
    const z0 = zMin + zIdx * dz;
    const z1 = z0 + dz;
    const pB = topPts[N - 1];
    const qB = bottomPts[N - 1];
    addQuad(
      new THREE.Vector3(pB.x, pB.y, z0),
      new THREE.Vector3(pB.x, pB.y, z1),
      new THREE.Vector3(qB.x, qB.y, z1),
      new THREE.Vector3(qB.x, qB.y, z0),
      { u: 0, v: 0 }, { u: 0, v: 1 }, { u: 0.1, v: 1 }, { u: 0.1, v: 0 }
    );
  }

  // 5. Front Cut Rim (thin 0.6mm thickness edge along the ribbon, open underneath!)
  for (let i = 0; i < N - 1; i++) {
    const pA = topPts[i];
    const pB = topPts[i + 1];
    const qA = bottomPts[i];
    const qB = bottomPts[i + 1];
    addQuad(
      new THREE.Vector3(pA.x, pA.y, zMax),
      new THREE.Vector3(qA.x, qA.y, zMax),
      new THREE.Vector3(qB.x, qB.y, zMax),
      new THREE.Vector3(pB.x, pB.y, zMax),
      { u: 0, v: 0 }, { u: 0, v: 0.1 }, { u: 0.1, v: 0.1 }, { u: 0.1, v: 0 }
    );
  }

  // 6. Back Cut Rim (thin 0.6mm thickness edge along the ribbon, open underneath!)
  for (let i = 0; i < N - 1; i++) {
    const pA = topPts[i];
    const pB = topPts[i + 1];
    const qA = bottomPts[i];
    const qB = bottomPts[i + 1];
    addQuad(
      new THREE.Vector3(pB.x, pB.y, zMin),
      new THREE.Vector3(qB.x, qB.y, zMin),
      new THREE.Vector3(qA.x, qA.y, zMin),
      new THREE.Vector3(pA.x, pA.y, zMin),
      { u: 0, v: 0 }, { u: 0, v: 0.1 }, { u: 0.1, v: 0.1 }, { u: 0.1, v: 0 }
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

async function main() {
  const geom = buildSheetGeometry();
  const box = new THREE.Box3().setFromBufferAttribute(geom.getAttribute('position'));
  const size = new THREE.Vector3();
  box.getSize(size);
  console.log('Geometry bounding box:', box.min, 'to', box.max);
  console.log('Size (meters): width =', size.x.toFixed(3), 'height =', size.y.toFixed(3), 'length =', size.z.toFixed(3));

  // Clean Zinium PBR Material matching the white/silver studio photo
  const material = new THREE.MeshStandardMaterial({
    name: 'Metal Galvanized B 10cm',
    color: 0xf5f7fa,
    metalness: 0.25,
    roughness: 0.40,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geom, material);
  mesh.name = 'KR3-760';

  const scene = new THREE.Scene();
  scene.name = 'Scene';
  scene.add(mesh);

  const exporter = new GLTFExporter();
  const glb = await exporter.parseAsync(scene, { binary: true });
  console.log('Final clean GLB length:', glb.byteLength);

  // Target paths
  const out1 = path.join(__dirname, '../public/assets/roofing-walling/atap/KR3.glb');
  const out2 = path.join(__dirname, '../../admin/public/assets/roofing-walling/atap/KR3.glb');

  fs.writeFileSync(out1, Buffer.from(glb));
  console.log('Wrote to:', out1);

  if (fs.existsSync(path.dirname(out2))) {
    fs.writeFileSync(out2, Buffer.from(glb));
    console.log('Wrote to:', out2);
  }
}

main().catch(console.error);
