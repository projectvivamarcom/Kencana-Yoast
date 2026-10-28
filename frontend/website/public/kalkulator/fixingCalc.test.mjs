import { hitungFixing, profilDidukung } from './fixingCalc.js';
import fs from 'fs';
const cases = JSON.parse(fs.readFileSync(process.argv[2] || './cases_out.json','utf8'));
const nama = { ecoclip1000:'ECOCLIP 1000', ecoclip690:'ECOCLIP 690', ecosnap:'ECOSNAP' };
let gagal = 0;
for (const c of cases) {
  const got = hitungFixing(nama[c.prof], c.lebar, c.sisi, c.gord);
  const exp = Math.ceil(c.excel_fixing - 1e-9);
  const ok = got === exp;
  if (!ok) gagal++;
  console.log(`${ok?'OK  ':'FAIL'} ${nama[c.prof].padEnd(13)} lebar=${String(c.lebar).padEnd(6)} sisi=${c.sisi} gording=${String(c.gord).padEnd(2)} excel=${c.excel_fixing.toFixed(3).padStart(10)} -> ${exp}  | kode=${got}`);
}
console.log(profilDidukung('Spandek') === false ? 'OK   profil lain tidak tersentuh (null)' : 'FAIL profil lain');
console.log(gagal ? `\n${gagal} GAGAL` : `\nSEMUA ${cases.length} SKENARIO COCOK DENGAN EXCEL`);
process.exit(gagal?1:0);
