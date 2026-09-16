import fs from 'fs';

const html = fs.readFileSync('scratch/live_pipa_galvanis.html', 'utf8');

// Find all CSS rules with background-image in the HTML
const bgMatches = html.match(/\.elementor-element-[a-z0-9]+[^}]*background(?:-image)?:[^}]+}/gi) || [];
bgMatches.forEach(rule => console.log(rule));

