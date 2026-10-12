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

function exportGLB(scene, filePath, animations = []) {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      scene,
      (gltf) => {
        fs.writeFileSync(filePath, Buffer.from(gltf));
        console.log('Successfully generated GLB:', filePath, 'Size:', (gltf.byteLength / 1024).toFixed(1), 'KB');
        resolve();
      },
      (error) => {
        console.error('Export error:', error);
        reject(error);
      },
      { binary: true, animations }
    );
  });
}

// Generate the transition duct from rectangular base to circular neck
function createTransitionDuctGeometry(baseW, baseD, ductH, neckR, segments = 64) {
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  const halfW = baseW / 2;
  const halfD = baseD / 2;
  const vSteps = 16;

  function getRectPoint(theta, w, d, cornerRadius = 0.04) {
    let t = theta;
    while (t < -Math.PI) t += 2 * Math.PI;
    while (t > Math.PI) t -= 2 * Math.PI;

    const cos = Math.cos(t);
    const sin = Math.sin(t);

    const rx = Math.abs(cos) > 1e-5 ? (cos > 0 ? (w - cornerRadius) : (-w + cornerRadius)) / cos : 1e9;
    const rz = Math.abs(sin) > 1e-5 ? (sin > 0 ? (d - cornerRadius) : (-d + cornerRadius)) / sin : 1e9;

    let r = Math.min(Math.abs(rx), Math.abs(rz));
    let x = r * cos;
    let z = r * sin;

    x = Math.max(-w, Math.min(w, x));
    z = Math.max(-d, Math.min(d, z));

    if (Math.abs(x) > (w - cornerRadius) && Math.abs(z) > (d - cornerRadius)) {
      const cx = (w - cornerRadius) * Math.sign(x);
      const cz = (d - cornerRadius) * Math.sign(z);
      const angle = Math.atan2(z - cz, x - cx);
      x = cx + Math.cos(angle) * cornerRadius;
      z = cz + Math.sin(angle) * cornerRadius;
    }

    return { x, z };
  }

  for (let l = 0; l <= vSteps; l++) {
    const v = l / vSteps;
    const y = v * ductH;

    const blend = Math.pow(v, 1.15);

    for (let s = 0; s <= segments; s++) {
      const u = s / segments;
      const angle = u * Math.PI * 2;

      const rectPt = getRectPoint(angle, halfW, halfD);
      const circX = neckR * Math.cos(angle);
      const circZ = neckR * Math.sin(angle);

      let x = (1 - blend) * rectPt.x + blend * circX;
      let z = (1 - blend) * rectPt.z + blend * circZ;

      // Authentic vertical seam ridge at the 4 cardinal centers (sheet metal joint)
      const isEastWest = Math.abs(Math.sin(angle)) < 0.06;
      const isNorthSouth = Math.abs(Math.cos(angle)) < 0.06;
      if ((isEastWest || isNorthSouth) && v < 0.85) {
        const seamOut = (1 - v) * 0.0035;
        x += Math.cos(angle) * seamOut;
        z += Math.sin(angle) * seamOut;
      }

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const rowSize = segments + 1;
  for (let l = 0; l < vSteps; l++) {
    for (let s = 0; s < segments; s++) {
      const a = l * rowSize + s;
      const b = (l + 1) * rowSize + s;
      const c = (l + 1) * rowSize + (s + 1);
      const d = l * rowSize + (s + 1);

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geom.setIndex(indices);
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();

  return geom;
}

// Generate a realistic curved aerodynamic turbine vane
function createTurbineBladeGeometry(hBottom, hTop, rBase, rMax, rTop, twistRad, widthAngle) {
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  const hSteps = 24;
  const wSteps = 8;
  const centerV = 0.45; // Max bulge height fraction

  for (let i = 0; i <= hSteps; i++) {
    const v = i / hSteps;
    const y = hBottom + v * (hTop - hBottom);

    // Smooth bulbous profile with full rounded spherical shoulders
    let r;
    if (v <= centerV) {
      const norm = (centerV - v) / centerV;
      r = rMax - (rMax - rBase) * norm * norm;
    } else {
      const norm = (v - centerV) / (1 - centerV);
      r = rMax - (rMax - rTop) * norm * norm;
    }

    // Aerodynamic spiral sweep angle along height
    const sweepAngle = Math.pow(v, 1.05) * twistRad;

    for (let j = 0; j <= wSteps; j++) {
      const u = j / wSteps; // 0 to 1 across vane width
      const spanAngle = (u - 0.5) * widthAngle;
      const theta = sweepAngle + spanAngle;

      // Aerodynamic vane camber: curved cup to scoop escaping heat and catch breeze
      const camber = 0.007 * Math.sin(u * Math.PI);
      // Central pressed stiffening ridge
      const centerDist = Math.abs(u - 0.5);
      const ridge = centerDist < 0.15 ? 0.0025 * Math.cos(centerDist * Math.PI / 0.15) : 0;

      const currentR = r + camber + ridge;
      const x = currentR * Math.cos(theta);
      const z = currentR * Math.sin(theta);

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const rowSize = wSteps + 1;
  for (let i = 0; i < hSteps; i++) {
    for (let j = 0; j < wSteps; j++) {
      const a = i * rowSize + j;
      const b = (i + 1) * rowSize + j;
      const c = (i + 1) * rowSize + (j + 1);
      const d = i * rowSize + (j + 1);

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geom.setIndex(indices);
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();

  return geom;
}

export async function generateTurbineVentilatorModel() {
  const scene = new THREE.Scene();
  scene.name = 'TurbinVentilatorScene';

  // Authentic Zinium PBR Materials (calibrated for high fidelity web rendering)
  const ziniumMaterial = new THREE.MeshStandardMaterial({
    color: 0xe6e9ec,
    metalness: 0.86,
    roughness: 0.24,
    name: 'Zinium_Steel',
    side: THREE.DoubleSide
  });

  const ziniumAccentMaterial = new THREE.MeshStandardMaterial({
    color: 0xc8ced4,
    metalness: 0.90,
    roughness: 0.22,
    name: 'Zinium_Accent',
    side: THREE.DoubleSide
  });

  const mechanicalMaterial = new THREE.MeshStandardMaterial({
    color: 0x3d4450,
    metalness: 0.75,
    roughness: 0.35,
    name: 'Mechanical_Parts'
  });

  // Real Dimensions from Technical Specs:
  // Base Flange: 74 cm x 64 cm
  // Transition Duct: ~38 cm height
  // Collar: Diameter 55 cm (R = 0.275 m)
  // Turbine Rotor: Diameter 61.5 cm (R = 0.3075 m), Height 42 cm
  // Total Height: 80 cm

  const flangeWidth = 0.74; // 74 cm
  const flangeDepth = 0.64; // 64 cm
  const ductBottomW = 0.68;
  const ductBottomD = 0.58;
  const ductHeight = 0.38;
  const neckRadius = 0.275; // 55 cm diameter / 2
  const neckHeight = 0.045;

  // ==========================================
  // 1. BASE ASSEMBLY (Stationary Dudukan & Pangkon)
  // ==========================================
  const baseGroup = new THREE.Group();
  baseGroup.name = 'BaseAssembly';

  // 1a. Base Mounting Flange Brim (Plat Pangkon Bawah)
  const brimShape = new THREE.Shape();
  brimShape.moveTo(-flangeWidth / 2, -flangeDepth / 2);
  brimShape.lineTo(flangeWidth / 2, -flangeDepth / 2);
  brimShape.lineTo(flangeWidth / 2, flangeDepth / 2);
  brimShape.lineTo(-flangeWidth / 2, flangeDepth / 2);
  brimShape.closePath();

  const holePath = new THREE.Path();
  holePath.moveTo(-ductBottomW / 2, -ductBottomD / 2);
  holePath.lineTo(ductBottomW / 2, -ductBottomD / 2);
  holePath.lineTo(ductBottomW / 2, ductBottomD / 2);
  holePath.lineTo(-ductBottomW / 2, ductBottomD / 2);
  holePath.closePath();
  brimShape.holes.push(holePath);

  const brimGeom = new THREE.ExtrudeGeometry(brimShape, {
    depth: 0.005,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2
  });
  const brimMesh = new THREE.Mesh(brimGeom, ziniumMaterial);
  brimMesh.rotation.x = Math.PI / 2;
  brimMesh.position.y = 0.005;
  baseGroup.add(brimMesh);

  // Outer hem flange border
  const hemWGeom = new THREE.BoxGeometry(flangeWidth, 0.012, 0.006);
  const hemFront = new THREE.Mesh(hemWGeom, ziniumAccentMaterial);
  hemFront.position.set(0, 0.008, flangeDepth / 2);
  const hemBack = new THREE.Mesh(hemWGeom, ziniumAccentMaterial);
  hemBack.position.set(0, 0.008, -flangeDepth / 2);
  baseGroup.add(hemFront, hemBack);

  const hemDGeom = new THREE.BoxGeometry(0.006, 0.012, flangeDepth);
  const hemRight = new THREE.Mesh(hemDGeom, ziniumAccentMaterial);
  hemRight.position.set(flangeWidth / 2, 0.008, 0);
  const hemLeft = new THREE.Mesh(hemDGeom, ziniumAccentMaterial);
  hemLeft.position.set(-flangeWidth / 2, 0.008, 0);
  baseGroup.add(hemRight, hemLeft);

  // 1b. Transition Duct (Pangkon Bawah Pyramidal to Circular Loft)
  const ductGeom = createTransitionDuctGeometry(ductBottomW, ductBottomD, ductHeight, neckRadius, 64);
  const ductMesh = new THREE.Mesh(ductGeom, ziniumMaterial);
  ductMesh.position.y = 0.005;
  baseGroup.add(ductMesh);

  // 1c. Neck Collar (Pangkon Atas Ring)
  const collarGeom = new THREE.CylinderGeometry(neckRadius, neckRadius, neckHeight, 64, 1, true);
  const collarMesh = new THREE.Mesh(collarGeom, ziniumMaterial);
  collarMesh.position.y = ductHeight + neckHeight / 2 + 0.005;
  baseGroup.add(collarMesh);

  // Collar rolled bead ring
  const beadGeom = new THREE.TorusGeometry(neckRadius + 0.002, 0.003, 8, 64);
  beadGeom.rotateX(Math.PI / 2);
  const beadMesh = new THREE.Mesh(beadGeom, ziniumAccentMaterial);
  beadMesh.position.y = ductHeight + neckHeight + 0.004;
  baseGroup.add(beadMesh);

  // 1d. Stationary Internal Axle Shaft & Cross Support Spider
  const shaftHeight = 0.41;
  const shaftGeom = new THREE.CylinderGeometry(0.012, 0.012, shaftHeight, 20);
  const shaftMesh = new THREE.Mesh(shaftGeom, mechanicalMaterial);
  shaftMesh.position.y = ductHeight + shaftHeight / 2;
  baseGroup.add(shaftMesh);

  // Stationary Cross-arms inside collar
  const crossGeom1 = new THREE.BoxGeometry(neckRadius * 1.96, 0.006, 0.025);
  const cross1 = new THREE.Mesh(crossGeom1, mechanicalMaterial);
  cross1.position.y = ductHeight + 0.015;
  const cross2 = new THREE.Mesh(crossGeom1, mechanicalMaterial);
  cross2.rotation.y = Math.PI / 2;
  cross2.position.y = ductHeight + 0.015;
  baseGroup.add(cross1, cross2);

  scene.add(baseGroup);

  // ==========================================
  // 2. ROTOR ASSEMBLY (Kincir Turbin - Spinning Head)
  // ==========================================
  const rotorGroup = new THREE.Group();
  rotorGroup.name = 'TurbineRotor';

  const rotorBaseY = ductHeight + neckHeight + 0.006; // ~0.431 m
  const kincirHeight = 0.395; // 39.5 cm blade span
  const rBase = neckRadius + 0.003; // 0.278 m
  const rMax = 0.3075; // 61.5 cm diameter / 2
  const rTop = 0.210; // 42 cm top dome disc diameter / 2
  const twistAngle = 0.34; // ~19.5° aerodynamic twist

  // 2a. Rotor Bottom Mounting Ring (Ring Bawah Kincir)
  const rotorRingGeom = new THREE.CylinderGeometry(rBase, rBase, 0.028, 64, 1, true);
  const rotorRingMesh = new THREE.Mesh(rotorRingGeom, ziniumAccentMaterial);
  rotorRingMesh.position.y = rotorBaseY + 0.014;
  rotorGroup.add(rotorRingMesh);

  const rotorLipGeom = new THREE.TorusGeometry(rBase + 0.002, 0.0025, 8, 64);
  rotorLipGeom.rotateX(Math.PI / 2);
  const rotorLipMesh = new THREE.Mesh(rotorLipGeom, ziniumMaterial);
  rotorLipMesh.position.y = rotorBaseY + 0.028;
  rotorGroup.add(rotorLipMesh);

  // 2b. Aerodynamic Turbine Vanes (36 Sirip Lengkung Kincir)
  const bladeCount = 36;
  const singleBladeGeom = createTurbineBladeGeometry(
    rotorBaseY + 0.012,
    rotorBaseY + kincirHeight,
    rBase,
    rMax,
    rTop,
    twistAngle,
    (2 * Math.PI / bladeCount) * 1.25
  );

  const bladesGroup = new THREE.Group();
  bladesGroup.name = 'TurbineBlades';

  const rivetGeom = new THREE.SphereGeometry(0.003, 8, 8);

  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const bladeMesh = new THREE.Mesh(singleBladeGeom, ziniumMaterial);
    bladeMesh.rotation.y = angle;
    bladesGroup.add(bladeMesh);

    // Bottom mounting rivet stud
    const rivet = new THREE.Mesh(rivetGeom, ziniumAccentMaterial);
    rivet.position.set(
      (rBase + 0.002) * Math.cos(angle),
      rotorBaseY + 0.014,
      (rBase + 0.002) * Math.sin(angle)
    );
    rotorGroup.add(rivet);
  }
  rotorGroup.add(bladesGroup);

  // 2c. Top Dome Disc & Hub Cap (Kubah Atas Turbin)
  const topDomeY = rotorBaseY + kincirHeight;

  // Broad shallow top disc matching real photo
  const domeRadius = rTop + 0.006;
  const domeDiscGeom = new THREE.CylinderGeometry(domeRadius * 0.90, domeRadius, 0.018, 48);
  const domeDiscMesh = new THREE.Mesh(domeDiscGeom, ziniumMaterial);
  domeDiscMesh.position.y = topDomeY + 0.009;
  rotorGroup.add(domeDiscMesh);

  // Top disc outer rolled rim
  const topRimGeom = new THREE.TorusGeometry(domeRadius, 0.0035, 8, 48);
  topRimGeom.rotateX(Math.PI / 2);
  const topRimMesh = new THREE.Mesh(topRimGeom, ziniumAccentMaterial);
  topRimMesh.position.y = topDomeY;
  rotorGroup.add(topRimMesh);

  // Low-profile center hub cap (Tutup Poros Pusat)
  const hubGeom = new THREE.SphereGeometry(0.052, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45);
  const hubMesh = new THREE.Mesh(hubGeom, ziniumAccentMaterial);
  hubMesh.position.y = topDomeY + 0.012;
  rotorGroup.add(hubMesh);

  // Center acorn nut / spinner pin
  const pinGeom = new THREE.CylinderGeometry(0.012, 0.015, 0.015, 16);
  const pinMesh = new THREE.Mesh(pinGeom, mechanicalMaterial);
  pinMesh.position.y = topDomeY + 0.035;
  rotorGroup.add(pinMesh);

  // Embossed concentric rib ring on top dome
  const ribRingGeom = new THREE.TorusGeometry(domeRadius * 0.55, 0.0025, 8, 48);
  ribRingGeom.rotateX(Math.PI / 2);
  const ribRingMesh = new THREE.Mesh(ribRingGeom, ziniumAccentMaterial);
  ribRingMesh.position.y = topDomeY + 0.016;
  rotorGroup.add(ribRingMesh);

  // Internal rotating top bearing sleeve
  const topBearingGeom = new THREE.CylinderGeometry(0.026, 0.026, 0.045, 20);
  const topBearingMesh = new THREE.Mesh(topBearingGeom, mechanicalMaterial);
  topBearingMesh.position.y = topDomeY - 0.02;
  rotorGroup.add(topBearingMesh);

  scene.add(rotorGroup);

  // ==========================================
  // 3. ANIMATION: Smooth Continuous Rotation
  // ==========================================
  const duration = 5.0; // 5.0s per revolution (realistic steady natural spin)
  const numFrames = 8;
  const times = [];
  const quaternionValues = [];

  for (let f = 0; f <= numFrames; f++) {
    const t = (f / numFrames) * duration;
    times.push(t);

    const angle = (f / numFrames) * Math.PI * 2;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    quaternionValues.push(q.x, q.y, q.z, q.w);
  }

  const track = new THREE.QuaternionKeyframeTrack('TurbineRotor.quaternion', times, quaternionValues);
  const spinClip = new THREE.AnimationClip('SpinningTurbine', duration, [track]);

  // Center the model vertically around its center of gravity
  const totalCenterY = 0.40;
  baseGroup.position.y -= totalCenterY;
  rotorGroup.position.y -= totalCenterY;

  return { scene, animations: [spinClip] };
}

async function main() {
  const { scene, animations } = await generateTurbineVentilatorModel();

  const targetDir = 'public/assets/roofing-walling/aksesoris';
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const targetPath = path.join(targetDir, 'Turbin-Ventilator.glb');
  await exportGLB(scene, targetPath, animations);

  const outputDir = '.output/public/assets/roofing-walling/aksesoris';
  if (fs.existsSync(outputDir)) {
    const outputPath = path.join(outputDir, 'Turbin-Ventilator.glb');
    fs.copyFileSync(targetPath, outputPath);
    console.log('Copied to output:', outputPath);
  }

  console.log('Done generating high fidelity Turbin Ventilator 3D GLB model!');
}

main().catch(console.error);
