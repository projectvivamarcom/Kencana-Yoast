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

console.log('Building End Stop Floordeck 3D Model...');

const scene = new THREE.Scene();

// Material: High-quality Zinium Galvanized Zinc Steel (PBR)
const zincMaterial = new THREE.MeshStandardMaterial({
  color: 0xdcdfe4,
  metalness: 0.85,
  roughness: 0.35,
  name: 'ZiniumGalvanizedSteel',
  side: THREE.DoubleSide
});

// Dimensions in meters
const t = 0.0012; // 1.2mm thickness for clean solid geometry
const wBottom = 0.055; // 55mm bottom flange
const hWeb = 0.110; // 110mm web height
const wTop = 0.025; // 25mm top flange
const lipLen = 0.015; // 15mm return lip
const lipAngle = (55 * Math.PI) / 180; // 55 degrees downward
const lipDx = lipLen * Math.cos(lipAngle);
const lipDy = -lipLen * Math.sin(lipAngle);
const length = 0.85; // 850mm length

// Build 2D polygon profile (counter-clockwise)
const shape = new THREE.Shape();

// Outer path
// 1. Bottom flange tip
shape.moveTo(wBottom, 0);
// 2. Bottom outer corner
shape.lineTo(0, 0);
// 3. Top outer corner
shape.lineTo(0, hWeb);
// 4. Top flange outer corner
shape.lineTo(wTop, hWeb);
// 5. Lip outer tip
shape.lineTo(wTop + lipDx, hWeb + lipDy);

// Tip of return lip
// Normal vector perpendicular to lip
const lipNx = -Math.sin(lipAngle) * t;
const lipNy = -Math.cos(lipAngle) * t;
shape.lineTo(wTop + lipDx + lipNx, hWeb + lipDy + lipNy);

// Inner path going back
// Inner lip corner
shape.lineTo(wTop - t * 0.3, hWeb - t);
// Inner top flange to web corner
shape.lineTo(t, hWeb - t);
// Inner bottom corner
shape.lineTo(t, t);
// Inner bottom flange tip
shape.lineTo(wBottom, t);
// Close back to (wBottom, 0)
shape.lineTo(wBottom, 0);

// Extrude along Z axis
const extrudeSettings = {
  steps: 2,
  depth: length,
  bevelEnabled: false
};

const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
geometry.center();
geometry.computeVertexNormals();

// Create Mesh
const mesh = new THREE.Mesh(geometry, zincMaterial);
mesh.name = 'EndStopFloordeck';

// Center mesh
mesh.position.set(0, 0, 0);
scene.add(mesh);

// Export to GLB
const exporter = new GLTFExporter();
try {
  const gltf = await exporter.parseAsync(scene, { binary: true });
  const outputPath = 'public/assets/struktural/End-Stop.glb';
  fs.writeFileSync(outputPath, Buffer.from(gltf));
  console.log(`GLB exported successfully to ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
} catch (error) {
  console.error('Error exporting GLB:', error);
}

