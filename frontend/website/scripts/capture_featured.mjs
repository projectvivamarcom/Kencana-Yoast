import { execSync } from 'child_process';
import path from 'path';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const artifactDir = 'C:\\Users\\KENCANA\\.gemini\\antigravity\\brain\\c46dfd81-9194-4f61-ae8f-c2a88dc0c721';

const outFile = path.join(artifactDir, 'verify_featured_products_clean.png');
console.log('Capturing homepage featured products...');
try {
  // Capture viewport around the products section
  execSync(`"${edgePath}" --headless --disable-gpu --window-size=1440,3200 --virtual-time-budget=6000 --screenshot="${outFile}" "http://localhost:3000"`, {
    timeout: 35000
  });
  console.log('Saved verify_featured_products_clean.png');
} catch (err) {
  console.error('Failed:', err.message);
}

