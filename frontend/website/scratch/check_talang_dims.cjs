const fs = require('fs');
const path = require('path');

const dir = 'C:/Kencana-Yoast/frontend/website/public/assets/img/homepage';
const files = ['1.png', '2.png', '3.png', '4.png'];

files.forEach(f => {
  const p = path.join(dir, f);
  const buf = Buffer.alloc(32);
  const fd = fs.openSync(p, 'r');
  fs.readSync(fd, buf, 0, 32, 0);
  fs.closeSync(fd);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  console.log(`${f}: ${w}x${h}, size: ${fs.statSync(p).size}`);
});
