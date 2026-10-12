import { execSync } from 'child_process';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outFile = 'C:\\Kencana-Yoast\\frontend\\website\\scratch\\full_page.png';

try {
  execSync(`"${chromePath}" --headless=new --disable-gpu --window-size=1440,6000 --virtual-time-budget=6000 --screenshot="${outFile}" "http://localhost:3000/detail-produk-struktural-atap-nok-atap-standart"`);
  console.log('SUCCESS');
} catch (e) {
  console.error('ERROR:', e.message);
}

