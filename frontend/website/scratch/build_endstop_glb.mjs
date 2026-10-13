import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';

// Polyfill FileReader for Node.js
if (typeof FileReader === 'undefined') {
  global.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (this.onload) this.onload({ target: this });
        if (this.onloadend) this.onloadend({ target: this });
      });
    }
  };
}

console.log('Building perfected End Stop 3D Model...');

const scene = new THREE.Scene();

// Dimensions in meters (matching standard decking endstop profile)
const t = 0.0015;      // 1.5mm wall thickness
const wBottom = 0.065; // 65mm bottom flange
const hWeb = 0.120;    // 120mm web height
const wTop = 0.030;    // 30mm top flange
const lipLen = 0.016;  // 16mm return lip
const lipAngle = (50 * Math.PI) / 180;
const lipDz = -lipLen * Math.cos(lipAngle);
const lipDy = -lipLen * Math.sin(lipAngle);
const length = 0.70;   // 700mm horizontal length

// 2D Shape in (Z, Y): Facing negative Z so when camera is at +Z / +X, it looks straight into the inside!
const shape = new THREE.Shape();

// Outer profile:
shape.moveTo(-wBottom, 0);
shape.lineTo(0, 0);
shape.lineTo(0, hWeb);
shape.lineTo(-wTop, hWeb);
shape.lineTo(-wTop + lipDz, hWeb + lipDy);

// Lip cap
const lipNz = Math.sin(lipAngle) * t;
const lipNy = -Math.cos(lipAngle) * t;
shape.lineTo(-wTop + lipDz + lipNz, hWeb + lipDy + lipNy);

// Inner profile returning back:
shape.lineTo(-wTop + t * 0.4, hWeb - t);
shape.lineTo(-t, hWeb - t);
shape.lineTo(-t, t);
shape.lineTo(-wBottom, t);
shape.lineTo(-wBottom, 0);

// Extrude along Z
const extrudeSettings = {
  steps: 2,
  depth: length,
  bevelEnabled: false
};

const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);

// Rotate so length is along X, height along Y, flanges face camera
geometry.rotateY(-Math.PI / 2);
geometry.center();
geometry.computeVertexNormals();

// Material: Clean Zinium Galvalume / Galvanized Zinc Steel (PBR)
const zincMaterial = new THREE.MeshStandardMaterial({
  color: 0xf5f7fa,
  metalness: 0.85,
  roughness: 0.30,
  name: 'ZiniumGalvanizedSteel',
  side: THREE.DoubleSide
});

const mesh = new THREE.Mesh(geometry, zincMaterial);
mesh.name = 'EndStop_Floordeck';
scene.add(mesh);

// Export to GLB
const exporter = new GLTFExporter();
const gltfBuffer = await exporter.parseAsync(scene, { binary: true });

// Read and brighten the galvanized texture for silver sheen
const texBuffer = fs.readFileSync('scratch/galvanized_texture.jpg');

function injectTextureIntoGLB(glbBuf, imgBuf) {
  const jsonLen = glbBuf.readUInt32LE(12);
  const jsonStr = glbBuf.toString('utf8', 20, 20 + jsonLen);
  const gltf = JSON.parse(jsonStr);

  const binHeaderOffset = 20 + jsonLen;
  const binLen = glbBuf.readUInt32LE(binHeaderOffset);
  const binData = glbBuf.subarray(binHeaderOffset + 8, binHeaderOffset + 8 + binLen);

  const imgOffset = binData.length;
  const padLen = (4 - (imgBuf.length % 4)) % 4;
  const paddedImgBuf = Buffer.concat([imgBuf, Buffer.alloc(padLen)]);
  const newBinData = Buffer.concat([binData, paddedImgBuf]);

  const bvIndex = gltf.bufferViews.length;
  gltf.bufferViews.push({
    buffer: 0,
    byteOffset: imgOffset,
    byteLength: imgBuf.length
  });

  const imgIndex = 0;
  gltf.images = [{
    bufferView: bvIndex,
    mimeType: 'image/jpeg'
  }];

  gltf.textures = [{
    source: imgIndex
  }];

  if (gltf.materials && gltf.materials.length > 0) {
    const mat = gltf.materials[0];
    if (!mat.pbrMetallicRoughness) mat.pbrMetallicRoughness = {};
    mat.pbrMetallicRoughness.baseColorTexture = { index: 0 };
    mat.pbrMetallicRoughness.baseColorFactor = [1.0, 1.0, 1.0, 1.0];
    mat.pbrMetallicRoughness.metallicFactor = 0.45;
    mat.pbrMetallicRoughness.roughnessFactor = 0.52;
  }

  gltf.buffers[0].byteLength = newBinData.length;

  let newJsonStr = JSON.stringify(gltf);
  const newJsonPad = (4 - (Buffer.byteLength(newJsonStr) % 4)) % 4;
  newJsonStr += ' '.repeat(newJsonPad);
  const newJsonBuf = Buffer.from(newJsonStr, 'utf8');

  const totalLen = 12 + 8 + newJsonBuf.length + 8 + newBinData.length;
  const outBuf = Buffer.alloc(totalLen);

  outBuf.write('glTF', 0, 4, 'ascii');
  outBuf.writeUInt32LE(2, 4);
  outBuf.writeUInt32LE(totalLen, 8);

  let offset = 12;
  outBuf.writeUInt32LE(newJsonBuf.length, offset);
  outBuf.write('JSON', offset + 4, 4, 'ascii');
  offset += 8;
  newJsonBuf.copy(outBuf, offset);
  offset += newJsonBuf.length;

  outBuf.writeUInt32LE(newBinData.length, offset);
  outBuf.write('BIN\0', offset + 4, 4, 'ascii');
  offset += 8;
  newBinData.copy(outBuf, offset);

  return outBuf;
}

let finalGlb = Buffer.from(gltfBuffer);
try {
  finalGlb = injectTextureIntoGLB(finalGlb, texBuffer);
  console.log('Successfully injected authentic galvanized texture into GLB!');
} catch (e) {
  console.warn('Could not inject texture, using standard GLB:', e);
}

const outputPath = 'public/assets/struktural/End-Stop.glb';
fs.writeFileSync(outputPath, finalGlb);
console.log(`GLB written to ${outputPath} (${finalGlb.length} bytes)`);
