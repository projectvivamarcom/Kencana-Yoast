import { execSync } from 'child_process';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outFile = 'C:\\Kencana-Yoast\\frontend\\website\\scratch\\turbin_ventilator_spec_3d.png';

try {
  console.log('Capturing turbin ventilator 3D specifications section...');
  execSync(`"${chromePath}" --headless=new --disable-gpu --window-size=1440,4200 --virtual-time-budget=9000 --screenshot="${outFile}" "http://localhost:3000/detail-produk-struktural-atap-turbin-ventilator#Spesifikasi"`, {
    timeout: 30000
  });
  console.log('SUCCESS');
} catch (e) {
  console.error('ERROR:', e.message);
}
