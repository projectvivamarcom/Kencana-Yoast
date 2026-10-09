const fs = require('fs');

async function inspectBannerRules() {
  const res = await fetch('https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-37431.css');
  const css = await res.text();
  
  // Find all sections or media queries containing bc5dae3
  const regex = /(@media[^{]+\{(?:[^{}]*\{[^{}]*\})+[^{}]*\})|([^{}]+bc5dae3[^{]*\{[^}]+\})/g;
  let match;
  while ((match = regex.exec(css)) !== null) {
    if (match[0].includes('bc5dae3') || match[0].includes('6a5d5f6') || match[0].includes('2027cc2')) {
      console.log('--- RULE ---');
      console.log(match[0]);
    }
  }
}

inspectBannerRules();

