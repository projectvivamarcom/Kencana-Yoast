import fs from 'fs';

function inspectTabs(filename) {
  const html = fs.readFileSync(filename, 'utf8');
  console.log(`\n========================================`);
  console.log(`TABS IN: ${filename}`);
  console.log(`========================================`);

  // Search for elementor tab titles or menu links
  const tabTitles = [...html.matchAll(/class="[^"]*elementor-tab-title[^"]*"[^>]*>(.*?)<\/div>/gs)].map(m => m[1].replace(/<[^>]+>/g, ' ').trim());
  console.log('Elementor tab titles:', tabTitles);

  // Search for widget tabs or active panels
  const tabPanels = [...html.matchAll(/class="[^"]*elementor-tab-content[^"]*"[^>]*>([\s\S]*?)<\/div>/gs)];
  console.log('Elementor tab panels count:', tabPanels.length);
  tabPanels.forEach((p, idx) => {
    const text = p[1].replace(/<[^>]+>/g, ' ').trim();
    const imgs = [...p[1].matchAll(/src=['"]([^'"]+)['"]/g)].map(m => m[1]).filter(u => !u.startsWith('data:'));
    console.log(`Panel ${idx}: text="${text.slice(0, 80)}" imgs=${JSON.stringify(imgs)}`);
  });
}

inspectTabs('scratch/talang.html');
inspectTabs('scratch/baut.html');
inspectTabs('scratch/insulasi.html');

