const fs = require('fs');
const html = fs.readFileSync('frontend/website/scratch/live_ecosnap.html', 'utf8');

// Find all matches of uploads/ or images
const urls = [...html.matchAll(/(https?:\/\/[^"'\s)]+wp-content\/uploads\/[^"'\s)]+)/gi)].map(m => m[1]);
console.log('Unique wp-content uploads URLs:');
console.log([...new Set(urls)]);

// Also check background-image or elementor section settings
const elementorBg = [...html.matchAll(/background(?:-image)?:\s*url\(([^)]+)\)/gi)].map(m => m[1]);
console.log('Elementor bg:', [...new Set(elementorBg)]);

// Check for JSON configs in Elementor or inline styles
const dataSettings = [...html.matchAll(/data-settings="([^"]+)"/gi)].map(m => m[1]);
for (const s of dataSettings) {
  try {
    const unescaped = s.replace(/&quot;/g, '"');
    if (unescaped.includes('background') || unescaped.includes('image') || unescaped.includes('.jpg') || unescaped.includes('.png')) {
      console.log('Data settings with image:', unescaped);
    }
  } catch (e) {}
}

