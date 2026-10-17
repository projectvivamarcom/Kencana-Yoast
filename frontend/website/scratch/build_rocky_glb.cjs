const fs = require('fs');
const path = require('path');

function pad4(buf) {
  const pad = (4 - (buf.length % 4)) % 4;
  if (pad === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(pad, 0)]);
}

function buildRockyGlb() {
  const srcGlbPath = path.join(__dirname, '../public/assets/roofing-walling/genteng/Genteng-Klasik.glb');
  const diffusePath = path.join(__dirname, 'rocky_diffuse_dense.jpg');
  const normalPath = path.join(__dirname, 'rocky_normal_dense.png');

  const srcBuf = fs.readFileSync(srcGlbPath);
  const jsonLen = srcBuf.readUInt32LE(12);
  const gltf = JSON.parse(srcBuf.toString('utf8', 20, 20 + jsonLen));

  const binHeaderOffset = 20 + jsonLen;
  const binLen = srcBuf.readUInt32LE(binHeaderOffset);
  const binOffset = binHeaderOffset + 8;
  const srcBin = srcBuf.subarray(binOffset, binOffset + binLen);

  const diffuseImg = fs.readFileSync(diffusePath);
  const normalImg = fs.readFileSync(normalPath);

  // Extract geometry slices from srcBin
  // bv0: indices: 0 to 123216
  const indicesBuf = srcBin.subarray(0, 123216);
  // bv1: position: 123216 to 354336
  const posBuf = srcBin.subarray(123216, 354336);
  // bv2: normal: 354336 to 585456
  const normalGeomBuf = srcBin.subarray(354336, 585456);
  // bv4: texcoord_0: 597680 to 751760
  const texcoordBuf = srcBin.subarray(597680, 597680 + 154080);

  // Pack contiguous bin buffer
  let offset = 0;

  const bv0 = { buffer: 0, byteLength: indicesBuf.length, byteOffset: offset, target: 34963 };
  offset += indicesBuf.length;

  const bv1 = { buffer: 0, byteLength: posBuf.length, byteOffset: offset, byteStride: 12, target: 34962 };
  offset += posBuf.length;

  const bv2 = { buffer: 0, byteLength: normalGeomBuf.length, byteOffset: offset, byteStride: 12, target: 34962 };
  offset += normalGeomBuf.length;

  const bv3 = { buffer: 0, byteLength: texcoordBuf.length, byteOffset: offset, byteStride: 8, target: 34962 };
  offset += texcoordBuf.length;

  // Align to 4 bytes before images
  const padGeom = (4 - (offset % 4)) % 4;
  offset += padGeom;

  const bv4 = { buffer: 0, byteLength: diffuseImg.length, byteOffset: offset };
  const paddedDiffuse = pad4(diffuseImg);
  offset += paddedDiffuse.length;

  const bv5 = { buffer: 0, byteLength: normalImg.length, byteOffset: offset };
  const paddedNormal = pad4(normalImg);
  offset += paddedNormal.length;

  const combinedBin = Buffer.concat([
    indicesBuf,
    posBuf,
    normalGeomBuf,
    texcoordBuf,
    Buffer.alloc(padGeom, 0),
    paddedDiffuse,
    paddedNormal
  ]);

  // Construct new glTF JSON
  const newGltf = {
    asset: gltf.asset || { generator: "KENCANA 3D Pipeline", version: "2.0" },
    scene: gltf.scene || 0,
    scenes: gltf.scenes || [{ nodes: [0] }],
    nodes: gltf.nodes,
    meshes: [
      {
        primitives: [
          {
            attributes: {
              NORMAL: 2,
              POSITION: 1,
              TEXCOORD_0: 3
            },
            indices: 0,
            material: 0,
            mode: 4
          }
        ]
      }
    ],
    materials: [
      {
        name: "Genteng Rocky Pasir Batu Alam",
        pbrMetallicRoughness: {
          baseColorTexture: {
            index: 0
          },
          baseColorFactor: [1.0, 1.0, 1.0, 1.0],
          metallicFactor: 0.15,
          roughnessFactor: 0.85
        },
        normalTexture: {
          index: 1,
          scale: 1.2
        },
        doubleSided: true
      }
    ],
    samplers: [
      {
        magFilter: 9729,
        minFilter: 9987,
        wrapS: 10497,
        wrapT: 10497
      }
    ],
    textures: [
      { sampler: 0, source: 0 },
      { sampler: 0, source: 1 }
    ],
    images: [
      { bufferView: 4, mimeType: "image/jpeg" },
      { bufferView: 5, mimeType: "image/png" }
    ],
    accessors: [
      { bufferView: 0, componentType: 5125, count: 30804, max: [19259], min: [0], type: "SCALAR" },
      { bufferView: 1, componentType: 5126, count: 19260, max: [350.5343017578125, 321.06298828125, 17.691802978515625], min: [0, 0, 0], type: "VEC3" },
      { bufferView: 2, componentType: 5126, count: 19260, max: [1, 1, 1], min: [-1, -1, -1], type: "VEC3" },
      { bufferView: 3, componentType: 5126, count: 19260, max: [383.10235595703125, 386.1360168457031], min: [-382.9723205566406, -285.9840087890625], type: "VEC2" }
    ],
    bufferViews: [bv0, bv1, bv2, bv3, bv4, bv5],
    buffers: [
      { byteLength: combinedBin.length }
    ]
  };

  // Convert JSON to buffer padded to 4 bytes with spaces
  let jsonStr = JSON.stringify(newGltf);
  const jsonPad = (4 - (Buffer.byteLength(jsonStr) % 4)) % 4;
  for (let i = 0; i < jsonPad; i++) {
    jsonStr += ' ';
  }
  const jsonBuf = Buffer.from(jsonStr, 'utf8');

  // Binary chunk must be padded to 4 bytes with zeros
  const binPad = (4 - (combinedBin.length % 4)) % 4;
  const finalBin = binPad > 0 ? Buffer.concat([combinedBin, Buffer.alloc(binPad, 0)]) : combinedBin;

  // GLB header: 12 bytes
  // Chunk 0 (JSON): 8 bytes header + jsonBuf
  // Chunk 1 (BIN): 8 bytes header + finalBin
  const totalGlbLen = 12 + 8 + jsonBuf.length + 8 + finalBin.length;

  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546C67, 0); // "glTF"
  header.writeUInt32LE(2, 4);          // version 2
  header.writeUInt32LE(totalGlbLen, 8); // total length

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonBuf.length, 0);
  jsonHeader.writeUInt32LE(0x4E4F534A, 4); // "JSON"

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(finalBin.length, 0);
  binHeader.writeUInt32LE(0x004E4942, 4); // "BIN\0"

  const finalGlb = Buffer.concat([
    header,
    jsonHeader,
    jsonBuf,
    binHeader,
    finalBin
  ]);

  const outPath = path.join(__dirname, '../public/assets/roofing-walling/genteng/Genteng-Rocky.glb');
  fs.writeFileSync(outPath, finalGlb);
  console.log('Successfully written Genteng-Rocky.glb! Size:', finalGlb.length, 'bytes');
}

buildRockyGlb();

