import fs from 'fs';

const html = fs.readFileSync('scratch/live_pipa_galvanis.html', 'utf8');

const startIdx = html.indexOf('data-id="18baaf2"');
const endIdx = html.indexOf('Kantor Pusat');
const sectionHtml = html.slice(startIdx, endIdx);

const imgRegex = /src=["']([^"']+)["']/g;
let m;
while ((m = imgRegex.exec(sectionHtml)) !== null) {
  if (!m[1].startsWith('data:')) {
    console.log(m[1]);
  }
}

// Check for 3D model-viewer or iframes or glb
const glbRegex = /[\w/-]+\.(?:glb|gltf)/g;
while ((m = glbRegex.exec(sectionHtml)) !== null) {
  console.log('3D GLB found:', m[0]);
}

