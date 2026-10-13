import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';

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
  const extrudeSettings = {
    steps: 1,
    depth: length,
    bevelEnabled: false
  };

  let geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.translate(0, 0, -length / 2);
  geometry = toCreasedNormals(geometry, Math.PI / 4);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  return mesh;
}

export async function generateWideFlangeGLB(outputPath) {
  const scene = new THREE.Scene();

  // Premium structural steel material: Satin neutral gray PBR
  // Matches the silvery-gray raw structural steel from user photo
  const steelMaterial = new THREE.MeshStandardMaterial({
    name: 'BesiBajaWideFlangeNetral',
    color: 0xb5bac3,      // Clean neutral steel gray (no hue tint)
    metalness: 0.88,      // Structural steel metalness
    roughness: 0.36,      // Satin finish for realistic reflections
  });

  const pairGroup = new THREE.Group();
  pairGroup.name = 'BesiWideFlangePair';

  // 1. Back Beam (Taller Heavy Profile: WF 240 x 120)
  const H1 = 0.240;
  const B1 = 0.120;
  const t1_1 = 0.007;
  const t2_1 = 0.0105;
  const r1 = 0.014;
  const cr1 = 0.0015;
  const L1 = 0.840;

  const beamBack = buildBeamMesh(H1, B1, t1_1, t2_1, r1, cr1, L1, steelMaterial, 'Beam_Back_WF240x120');
  // Back beam: in background (X = -0.080), floor level (Y = H1 / 2), shifted left (Z = +0.16)
  beamBack.position.set(-0.080, H1 / 2, 0.16);
  pairGroup.add(beamBack);

  // 2. Front Beam (Medium Heavy Profile: WF 160 x 80)
  const H2 = 0.160;
  const B2 = 0.080;
  const t1_2 = 0.0055;
  const t2_2 = 0.008;
  const r2 = 0.011;
  const cr2 = 0.0012;
  const L2 = 0.700;

  const beamFront = buildBeamMesh(H2, B2, t1_2, t2_2, r2, cr2, L2, steelMaterial, 'Beam_Front_WF160x80');
  // Front beam: in foreground (X = +0.080), floor level (Y = H2 / 2), shifted right (Z = -0.15)
  beamFront.position.set(0.080, H2 / 2, -0.15);
  pairGroup.add(beamFront);

  // Rotate group around Y by -40 degrees so beams run diagonally exactly matching user photo
  pairGroup.rotation.y = (-40 * Math.PI) / 180;

  // Compute bounding box after rotation and center the group around (0, 0, 0)
  const box = new THREE.Box3().setFromObject(pairGroup);
  const center = new THREE.Vector3();
  box.getCenter(center);
  pairGroup.position.set(-center.x, -center.y, -center.z);

  scene.add(pairGroup);

  const exporter = new GLTFExporter();
  const glbBuffer = await exporter.parseAsync(scene, { binary: true });

  fs.writeFileSync(outputPath, Buffer.from(glbBuffer));
  console.log(`Wide Flange GLB generated at: ${outputPath} (${fs.statSync(outputPath).size} bytes)`);

  const outputDist = '.output/public/assets/struktural/Wide-Flange.glb';
  if (fs.existsSync('.output/public/assets/struktural')) {
    fs.writeFileSync(outputDist, Buffer.from(glbBuffer));
    console.log(`Also copied to ${outputDist}`);
  }

  return outputPath;
}

if (process.argv[1].endsWith('generate_wide_flange_glb.mjs')) {
  const target = 'public/assets/struktural/Wide-Flange.glb';
  generateWideFlangeGLB(target);
}
