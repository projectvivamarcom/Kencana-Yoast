import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';
import { spawn } from 'child_process';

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

function createWFShape(H, B, t1, t2, r, cr = 0.001) {
  const shape = new THREE.Shape();
  shape.moveTo(B / 2 - cr, H / 2);
  shape.absarc(B / 2 - cr, H / 2 - cr, cr, Math.PI / 2, 0, true);
  shape.lineTo(B / 2, H / 2 - t2 + cr);
  shape.absarc(B / 2 - cr, H / 2 - t2 + cr, cr, 0, -Math.PI / 2, true);
  shape.lineTo(t1 / 2 + r, H / 2 - t2);
  shape.absarc(t1 / 2 + r, H / 2 - t2 - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(t1 / 2, -(H / 2 - t2 - r));
  shape.absarc(t1 / 2 + r, -(H / 2 - t2 - r), r, Math.PI, 3 * Math.PI / 2, false);
  shape.lineTo(B / 2 - cr, -(H / 2 - t2));
  shape.absarc(B / 2 - cr, -(H / 2 - t2) - cr, cr, Math.PI / 2, 0, true);
  shape.lineTo(B / 2, -H / 2 + cr);
  shape.absarc(B / 2 - cr, -H / 2 + cr, cr, 0, -Math.PI / 2, true);
  shape.lineTo(-B / 2 + cr, -H / 2);
  shape.absarc(-B / 2 + cr, -H / 2 + cr, cr, -Math.PI / 2, -Math.PI, true);
  shape.lineTo(-B / 2, -(H / 2 - t2) - cr);
  shape.absarc(-B / 2 + cr, -(H / 2 - t2) - cr, cr, Math.PI, Math.PI / 2, true);
  shape.lineTo(-(t1 / 2 + r), -(H / 2 - t2));
  shape.absarc(-(t1 / 2 + r), -(H / 2 - t2 - r), r, Math.PI / 2, 0, true);
  shape.lineTo(-t1 / 2, H / 2 - t2 - r);
  shape.absarc(-(t1 / 2 + r), H / 2 - t2 - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-B / 2 + cr, H / 2 - t2);
  shape.absarc(-B / 2 + cr, H / 2 - t2 + cr, cr, -Math.PI / 2, -Math.PI, true);
  shape.lineTo(-B / 2, H / 2 - cr);
  shape.absarc(-B / 2 + cr, H / 2 - cr, cr, Math.PI, Math.PI / 2, true);
  shape.closePath();
  return shape;
}

function buildBeamMesh(H, B, t1, t2, r, cr, length, material, name) {
  const shape = createWFShape(H, B, t1, t2, r, cr);
  const extrudeSettings = { steps: 1, depth: length, bevelEnabled: false };
  let geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.translate(0, 0, -length / 2);
  geometry = toCreasedNormals(geometry, Math.PI / 4);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  return mesh;
}

async function testAngle(angleDeg, suffix) {
  const scene = new THREE.Scene();
  const steelMaterial = new THREE.MeshStandardMaterial({
    name: 'BesiBajaWideFlangeNetral',
    color: 0xb0b6bf,
    metalness: 0.86,
    roughness: 0.38,
  });

  const pairGroup = new THREE.Group();
  const H1 = 0.220, B1 = 0.110, t1_1 = 0.006, t2_1 = 0.009, r1 = 0.012, cr1 = 0.0012, L1 = 0.920;
  const beamBack = buildBeamMesh(H1, B1, t1_1, t2_1, r1, cr1, L1, steelMaterial, 'BeamBack');
  beamBack.position.set(-0.075, H1 / 2, 0.16);
  pairGroup.add(beamBack);

  const H2 = 0.135, B2 = 0.070, t1_2 = 0.0045, t2_2 = 0.0068, r2 = 0.009, cr2 = 0.001, L2 = 0.760;
  const beamFront = buildBeamMesh(H2, B2, t1_2, t2_2, r2, cr2, L2, steelMaterial, 'BeamFront');
  beamFront.position.set(0.075, H2 / 2, -0.16);
  pairGroup.add(beamFront);

  pairGroup.rotation.y = (angleDeg * Math.PI) / 180;

  const box = new THREE.Box3().setFromObject(pairGroup);
  const center = new THREE.Vector3();
  box.getCenter(center);
  pairGroup.position.set(-center.x, -center.y, -center.z);
  scene.add(pairGroup);

  const exporter = new GLTFExporter();
  const glb = await exporter.parseAsync(scene, { binary: true });
  fs.writeFileSync(`public/assets/struktural/Wide-Flange.glb`, Buffer.from(glb));
  console.log(`Generated angle ${angleDeg}°`);
}

const angles = [
  { deg: 60, name: 'angle_60' },
  { deg: 110, name: 'angle_110' },
  { deg: -110, name: 'angle_m110' },
  { deg: -60, name: 'angle_m60' }
];

async function run() {
  for (const a of angles) {
    await testAngle(a.deg, a.name);
  }
}
run();
