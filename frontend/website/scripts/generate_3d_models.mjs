import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';
import path from 'path';

// Polyfill FileReader for Node.js
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then(buf => {
        this.result = buf;
        if (this.onload) this.onload({ target: this });
        if (this.onloadend) this.onloadend({ target: this });
      });
    }
  };
}

const outDir = 'public/assets/pendukung';

function exportGLB(scene, filePath) {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      scene,
      (gltf) => {
        fs.writeFileSync(filePath, Buffer.from(gltf));
        console.log('Successfully generated:', filePath);
        resolve();
      },
      (error) => {
        console.error('Export error:', error);
        reject(error);
      },
      { binary: true }
    );
  });
}

// 1. Generate Talang 3D Model
async function createTalang() {
  const scene = new THREE.Scene();

  // Create U-shaped gutter profile with lips
  // Width: 90mm = 0.9, Height: 87mm = 0.87, Thickness: 0.025
  const shape = new THREE.Shape();
  const w = 0.9;
  const h = 0.87;
  const t = 0.025;
  const lip = 0.08;

  // Outer contour
  shape.moveTo(-w / 2, h);
  shape.lineTo(-w / 2 - lip, h);
  shape.lineTo(-w / 2 - lip, h - t);
  shape.lineTo(-w / 2, h - t);
  shape.lineTo(-w / 2 + t * 1.5, t);
  shape.lineTo(w / 2 - t * 1.5, t);
  shape.lineTo(w / 2, h - t);
  shape.lineTo(w / 2 + lip, h - t);
  shape.lineTo(w / 2 + lip, h);
  shape.lineTo(w / 2 - t, h);
  shape.lineTo(w / 2 - t * 2, t * 2);
  shape.lineTo(-w / 2 + t * 2, t * 2);
  shape.lineTo(-w / 2 + t, h);
  shape.closePath();

  const extrudeSettings = {
    steps: 1,
    depth: 2.2,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2
  };

  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geom.center();

  // Zinium material
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd8d8d8,
    metalness: 0.85,
    roughness: 0.25,
    name: 'Zinium_Material',
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.rotation.y = -Math.PI / 6;
  scene.add(mesh);

  await exportGLB(scene, path.join(outDir, 'talang.glb'));
}

// 2. Generate Baut SDS 3D Model
async function createBaut() {
  const scene = new THREE.Scene();
  const group = new THREE.Group();

  const boltMat = new THREE.MeshStandardMaterial({
    color: 0xd0d4d9,
    metalness: 0.88,
    roughness: 0.22,
    name: 'Bolt_Material'
  });

  // Hex Head
  const hexGeom = new THREE.CylinderGeometry(0.42, 0.42, 0.35, 6);
  const hexMesh = new THREE.Mesh(hexGeom, boltMat);
  hexMesh.position.y = 1.35;
  group.add(hexMesh);

  // Integrated Flange Washer
  const flangeGeom = new THREE.CylinderGeometry(0.65, 0.65, 0.1, 32);
  const flangeMesh = new THREE.Mesh(flangeGeom, boltMat);
  flangeMesh.position.y = 1.15;
  group.add(flangeMesh);

  // EPDM Rubber Washer (dark grey)
  const epdmMat = new THREE.MeshStandardMaterial({
    color: 0x222225,
    roughness: 0.85,
    metalness: 0.1,
    name: 'EPDM_Rubber'
  });
  const epdmGeom = new THREE.CylinderGeometry(0.62, 0.62, 0.08, 32);
  const epdmMesh = new THREE.Mesh(epdmGeom, epdmMat);
  epdmMesh.position.y = 1.05;
  group.add(epdmMesh);

  // Threaded Shaft
  const shaftGeom = new THREE.CylinderGeometry(0.24, 0.24, 1.8, 32);
  const shaftMesh = new THREE.Mesh(shaftGeom, boltMat);
  shaftMesh.position.y = 0.1;
  group.add(shaftMesh);

  // Thread Rings
  for (let i = 0; i < 12; i++) {
    const threadGeom = new THREE.TorusGeometry(0.25, 0.035, 8, 24);
    const threadMesh = new THREE.Mesh(threadGeom, boltMat);
    threadMesh.rotation.x = Math.PI / 2;
    threadMesh.position.y = 0.85 - i * 0.13;
    group.add(threadMesh);
  }

  // Drill Point Tip (SDS point)
  const tipGeom = new THREE.ConeGeometry(0.24, 0.45, 16);
  tipGeom.rotateX(Math.PI);
  const tipMesh = new THREE.Mesh(tipGeom, boltMat);
  tipMesh.position.y = -0.95;
  group.add(tipMesh);

  group.rotation.x = Math.PI / 4;
  group.rotation.z = Math.PI / 6;
  scene.add(group);

  await exportGLB(scene, path.join(outDir, 'baut.glb'));
}

// 3. Generate Bubble Insulation 3D Model
async function createInsulasi() {
  const scene = new THREE.Scene();
  const group = new THREE.Group();

  const foilMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    metalness: 0.92,
    roughness: 0.18,
    name: 'Aluminium_Foil',
    side: THREE.DoubleSide
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.2,
    roughness: 0.7,
    name: 'Cardboard_Core'
  });

  // Roll Cylinder (outer foil roll)
  const rollGeom = new THREE.CylinderGeometry(0.65, 0.65, 1.8, 48, 1, true);
  const rollMesh = new THREE.Mesh(rollGeom, foilMat);
  rollMesh.rotation.z = Math.PI / 2;
  group.add(rollMesh);

  // Inner Core
  const coreGeom = new THREE.CylinderGeometry(0.22, 0.22, 1.81, 32);
  const coreMesh = new THREE.Mesh(coreGeom, coreMat);
  coreMesh.rotation.z = Math.PI / 2;
  group.add(coreMesh);

  // Side Caps with concentric spiral rings
  const capGeom = new THREE.RingGeometry(0.22, 0.65, 32);
  const leftCap = new THREE.Mesh(capGeom, foilMat);
  leftCap.rotation.y = -Math.PI / 2;
  leftCap.position.x = -0.9;
  group.add(leftCap);

  const rightCap = new THREE.Mesh(capGeom, foilMat);
  rightCap.rotation.y = Math.PI / 2;
  rightCap.position.x = 0.9;
  group.add(rightCap);

  // Unrolled Sheet flowing out
  const sheetShape = new THREE.Shape();
  sheetShape.moveTo(-0.9, 0);
  sheetShape.lineTo(0.9, 0);
  sheetShape.lineTo(0.9, 1.4);
  sheetShape.lineTo(-0.9, 1.4);
  sheetShape.closePath();

  const sheetGeom = new THREE.PlaneGeometry(1.8, 1.4, 24, 24);
  const pos = sheetGeom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const dy = y + 0.7;
    pos.setZ(i, -Math.sin(dy * 1.5) * 0.2 - 0.65);
  }
  sheetGeom.computeVertexNormals();

  const sheetMesh = new THREE.Mesh(sheetGeom, foilMat);
  sheetMesh.rotation.x = -Math.PI / 2.2;
  sheetMesh.position.y = -0.65;
  sheetMesh.position.z = 0.5;
  group.add(sheetMesh);

  group.rotation.y = -Math.PI / 4;
  group.rotation.x = Math.PI / 8;
  scene.add(group);

  await exportGLB(scene, path.join(outDir, 'bubble-insulation.glb'));
}

async function run() {
  await createTalang();
  await createBaut();
  await createInsulasi();
  console.log('All 3D models generated successfully!');
}
run();
