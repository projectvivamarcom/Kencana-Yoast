const fs = require('fs');
const path = require('path');

function getFiles(dir, exts = ['.vue', '.ts']) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (file === 'node_modules' || file === '.nuxt' || file === '.output' || file === 'dist') continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(fullPath, exts));
    } else {
      if (exts.some(ext => file.endsWith(ext))) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

const baseDir = 'c:/Kencana-Yoast/frontend/website';
const allFiles = getFiles(baseDir);

console.log('Total files scanned:', allFiles.length);

// 1. Check for `locale.value` outside computed in script
const nonReactiveLocale = [];
for (const file of allFiles) {
  const content = fs.readFileSync(file, 'utf8');
  // Match lines like: const something = locale.value === 'en' ? ...
  // that are not inside computed(() => ...)
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (line.includes('locale.value') && !line.includes('computed') && (line.includes('const ') || line.includes('let '))) {
      // check if it's inside a function or computed
      nonReactiveLocale.push({ file: file.replace(baseDir, ''), line: idx + 1, text: line.trim() });
    }
  });
}

console.log('\nPotential non-reactive locale.value usages (' + nonReactiveLocale.length + '):');
for (const item of nonReactiveLocale.slice(0, 30)) {
  console.log(`  ${item.file}:${item.line}: ${item.text}`);
}
