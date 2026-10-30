const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'frontend/website/composables');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));

files.forEach(file => {
  const content = fs.readFileSync(path.join(dir, file), 'utf8');
  if (content.includes('showcaseItems')) {
    const regex = /image:\s*['"]([^'"]+)['"]/g;
    let match;
    const images = [];
    while ((match = regex.exec(content)) !== null) {
      images.push(match[1]);
    }
    if (images.length > 0) {
      console.log(`=== ${file} ===`);
      images.forEach(img => {
        // check if file exists in public
        const pubPath = path.join(__dirname, 'frontend/website/public', img);
        let size = 'NOT FOUND';
        if (fs.existsSync(pubPath)) {
          const stat = fs.statSync(pubPath);
          size = `${stat.size} bytes`;
          if (img.endsWith('.png')) {
            try {
              const buf = fs.readFileSync(pubPath);
              const w = buf.readUInt32BE(16);
              const h = buf.readUInt32BE(20);
              size += ` (${w}x${h})`;
            } catch (e) {}
          }
        }
        console.log(`  ${img} -> ${size}`);
      });
    }
  }
});

