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

const nonReactiveAtSetup = [];

for (const file of allFiles) {
  const content = fs.readFileSync(file, 'utf8');
  let scriptContent = '';
  
  if (file.endsWith('.vue')) {
    const match = content.match(/<script\b[^>]*>([\s\S]*?)<\/script>/);
    if (match) {
      scriptContent = match[1];
    }
  } else {
    scriptContent = content;
  }
  
  if (!scriptContent.includes('locale.value')) continue;
  
  // Track braces / function scopes
  const lines = scriptContent.split('\n');
  let braceDepth = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Check if line contains assignment from locale.value
    if (/(?:const|let|var)\s+\w+\s*=.*locale\.value/.test(line)) {
      if (braceDepth === 0) {
        nonReactiveAtSetup.push({
          file: file.replace(baseDir, ''),
          line: i + 1,
          code: line.trim()
        });
      }
    }
    
    // Update brace depth (approximate)
    const openBraces = (line.match(/{|\(/g) || []).length;
    const closeBraces = (line.match(/}|\)/g) || []).length;
    braceDepth += (openBraces - closeBraces);
    if (braceDepth < 0) braceDepth = 0;
  }
}

console.log('Confirmed Non-Reactive locale.value at Top-Level Setup:');
for (const item of nonReactiveAtSetup) {
  console.log(`  ${item.file}:${item.line} -> ${item.code}`);
}
