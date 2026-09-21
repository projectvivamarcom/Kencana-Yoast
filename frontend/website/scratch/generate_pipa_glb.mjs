import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';

// Polyfill FileReader for Node.js environment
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

console.log('Building Pipa Hollow Galvanis 3D Model...');

const scene = new THREE.Scene();

// Material: High-quality Galvanized Zinc Steel (PBR)
const zincMaterial = new THREE.MeshStandardMaterial({
  color: 0x9ca3af,
  metalness: 0.85,
  roughness: 0.32,
  name: 'GalvanisZincSteel'
});

// Dimensions in meters
// 40mm x 60mm hollow rectangular tube, thickness 2mm, length 0.8m
const width = 0.040;  // 40mm
const height = 0.060; // 60mm
const thickness = 0.002; // 2mm
const length = 0.80;  // 800mm
const cornerRadius = 0.002; // 2mm radius corner (siku)

// Create 2D Shape with rounded outer rectangle and inner hole
const shape = new THREE.Shape();
const hw = width / 2;
const hh = height / 2;
const cr = cornerRadius;

// Outer path
shape.moveTo(-hw + cr, -hh);
shape.lineTo(hw - cr, -hh);
shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
shape.lineTo(hw, hh - cr);
shape.quadraticCurveTo(hw, hh, hw - cr, hh);
shape.lineTo(-hw + cr, hh);
shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
shape.lineTo(-hw, -hh + cr);
shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);

// Inner hole
const hole = new THREE.Path();
const ihw = hw - thickness;
const ihh = hh - thickness;
const icr = Math.max(0.0005, cr - thickness * 0.5);

hole.moveTo(-ihw + icr, -ihh);
hole.lineTo(ihw - icr, -ihh);
hole.quadraticCurveTo(ihw, -ihh, ihw, -ihh + icr);
hole.lineTo(ihw, ihh - icr);
hole.quadraticCurveTo(ihw, ihh, ihw - icr, ihh);
hole.lineTo(-ihw + icr, ihh);
hole.quadraticCurveTo(-ihw, ihh, -ihw, ihh - icr);
hole.lineTo(-ihw, -ihh + icr);
hole.quadraticCurveTo(-ihw, -ihh, -ihw + icr, -ihh);

shape.holes.push(hole);

// Extrude settings
const extrudeSettings = {
  steps: 1,
  depth: length,
  bevelEnabled: false
};

const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
geometry.center();
geometry.computeVertexNormals();

const mesh = new THREE.Mesh(geometry, zincMaterial);
mesh.name = 'PipaHollowGalvanis';
// Rotate slightly for nice isometric default viewing
mesh.rotation.y = Math.PI / 4;
mesh.rotation.x = Math.PI / 6;
scene.add(mesh);

// Export to GLB
const exporter = new GLTFExporter();
try {
  const gltf = await exporter.parseAsync(scene, { binary: true });
  const outputPath = 'c:/Kencana-Yoast/frontend/website/public/assets/struktural/pipa-galvanis.glb';
  fs.writeFileSync(outputPath, Buffer.from(gltf));
  console.log(`GLB exported successfully to ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
} catch (error) {
  console.error('Error exporting GLB:', error);
}

