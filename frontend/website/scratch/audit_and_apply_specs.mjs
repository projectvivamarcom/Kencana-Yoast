import fs from 'fs';
import path from 'path';

const COMPOSABLES_DIR = 'frontend/website/composables';

function patch(filename, replacements) {
  const filePath = path.join(COMPOSABLES_DIR, filename);
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return false;
  }
  let content = fs.readFileSync(filePath, 'utf-8');
  let changed = false;

  for (const [target, replacement] of replacements) {
    if (content.includes(target)) {
      content = content.replaceAll(target, replacement);
      changed = true;
    } else {
      console.warn(`[WARN] Pattern not found in ${filename}: "${target.substring(0, 50)}..."`);
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`[OK] Updated ${filename}`);
    return true;
  } else {
    console.log(`[NO-OP] No changes needed in ${filename}`);
    return false;
  }
}

console.log('=== AUDITING AND APPLYING EXACT 2026 CATALOG SPECIFICATIONS ===\n');

// 1. Ecotrim 1060
patch('useEcotrimProduct.ts', [
  ["{ label: 'Tebal Standar', value: '0.25 – 0.60 mm' }", "{ label: 'Tebal Standar', value: '0.25 – 0.50 mm' }"],
  ["{ label: 'Ketebalan Lembaran', value: '0.25 mm – 0.60 mm (BMT / TCT)' }", "{ label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' }"]
]);

// 2. Econine 765
patch('useEconineProduct.ts', [
  ["{ label: 'Lebar Efektif', value: '680 mm' }", "{ label: 'Lebar Efektif', value: '765 mm' }"],
  ["{ label: 'Tinggi Gelombang', value: '12 mm' }", "{ label: 'Tinggi Gelombang', value: '15 mm' }"],
  ["{ label: 'Tebal Standar', value: '0.25 – 0.45 mm' }", "{ label: 'Tebal Standar', value: '0.25 – 0.50 mm' }"],
  ["{ label: 'Ketebalan Lembaran', value: '0.25 mm – 0.45 mm (BMT / TCT)' }", "{ label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' }"],
  ["name: 'Econine 680',", "name: 'Econine 765',"],
  ["code: 'ECN-680',", "code: 'ECN-765',"],
  ["lebarEfektif: '680 mm',", "lebarEfektif: '765 mm',"],
  ["tinggiGelombang: '12 mm',", "tinggiGelombang: '15 mm',"]
]);

// 3. KR-9
patch('useKr9Product.ts', [
  ["{ label: 'Tinggi Gelombang', value: '18 mm' }", "{ label: 'Tinggi Gelombang', value: '25 mm' }"],
  ["{ label: 'Tinggi Rusuk Gelombang', value: '18 mm (Profil Sedang)' }", "{ label: 'Tinggi Gelombang', value: '25 mm' }"],
  ["tinggiGelombang: '18 mm',", "tinggiGelombang: '25 mm',"]
]);

// 4. KR-12
patch('useKr12Product.ts', [
  ["{ label: 'Tinggi Gelombang', value: '15 mm' }", "{ label: 'Tinggi Gelombang', value: '25 mm' }"],
  ["{ label: 'Tinggi Rusuk Gelombang', value: '15 mm (Low Rib Ekonomis)' }", "{ label: 'Tinggi Gelombang', value: '25 mm' }"],
  ["tinggiGelombang: '15 mm',", "tinggiGelombang: '25 mm',"]
]);

// 5. Gelombang Bulat
patch('useGelombangBulatProduct.ts', [
  ["{ label: 'Tebal Standar', value: '0.25 – 0.40 mm' }", "{ label: 'Tebal Standar', value: '0.25 – 0.50 mm' }"],
  ["{ label: 'Ketebalan Lembaran', value: '0.25 mm – 0.40 mm (BMT / TCT)' }", "{ label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' }"]
]);

// 6. Ecosnap
patch('useEcosnapProduct.ts', [
  ["{ label: 'Lebar Efektif', value: '410 mm' }", "{ label: 'Lebar Efektif', value: '445 mm' }"],
  ["name: 'Ecosnap 410',", "name: 'Ecosnap 445',"],
  ["code: 'ECSNAP-410',", "code: 'ECSNAP-445',"],
  ["lebarEfektif: '410 mm',", "lebarEfektif: '445 mm',"]
]);

// 7. Genteng Tora-Tora
patch('useGentengToraToraProduct.ts', [
  ["{ label: 'Tinggi Gelombang', value: '25 mm' }", "{ label: 'Tinggi Gelombang', value: '15 mm' }"],
  ["tinggiGelombang: '25 mm',", "tinggiGelombang: '15 mm',"]
]);

// 8. Ecodeck NT
patch('useEcodeckNtProduct.ts', [
  ["{ label: 'Pilihan Tebal', value: '0.60 – 1.00 mm' }", "{ label: 'Pilihan Tebal', value: '0.75 – 1.00 mm' }"]
]);

// 9. KF 620
patch('useKf620Product.ts', [
  ["{ label: 'Tinggi Profil', value: '54 mm' }", "{ label: 'Tinggi Profil', value: '55 mm' }"],
  ["{ label: 'Tinggi Rusuk Gelombang', value: '54 mm (High Tensile Deep Rib)' }", "{ label: 'Tinggi Rusuk Gelombang', value: '55 mm (High Tensile Deep Rib)' }"]
]);

// 10. Reng
patch('useRengProduct.ts', [
  ["{ label: 'Pilihan Tebal', value: '0.40 – 0.50 mm' }", "{ label: 'Pilihan Tebal', value: '0.35 – 0.50 mm' }"],
  ["{ label: 'Pilihan Tebal', value: '0.40 – 0.50 mm (#TidakTipuTipu)' }", "{ label: 'Pilihan Tebal', value: '0.35 – 0.50 mm (#TidakTipuTipu)' }"]
]);

// 11. Wall Angle
patch('useWallAngleProduct.ts', [
  ["{ label: 'Pilihan Tebal', value: '0.35 – 0.50 mm' }", "{ label: 'Pilihan Tebal', value: '0.30 – 0.55 mm' }"],
  ["{ label: 'Pilihan Tebal', value: '0.35 – 0.50 mm (#TidakTipuTipu)' }", "{ label: 'Pilihan Tebal', value: '0.30 – 0.55 mm (#TidakTipuTipu)' }"],
  ["{ label: 'Ketebalan', value: '0.35 – 0.50 mm' }", "{ label: 'Ketebalan', value: '0.30 – 0.55 mm' }"]
]);

// 12. CNP Hitam
patch('useCnpBajaHitamProduct.ts', [
  ["{ label: 'Ketebalan', value: '1.00 – 2.25 mm' }", "{ label: 'Ketebalan', value: '1.75 – 2.50 mm' }"]
]);

// 13. Ceiling 3D
patch('useCeilingProduct.ts', [
  ["{ label: 'Ketebalan', value: '(0.30 – 0.60) mm' }", "{ label: 'Ketebalan', value: '0.30 – 0.55 mm' }"]
]);

// 14. Airclad
patch('useAircladProduct.ts', [
  ["{ label: 'Lebar Modul', value: '200 – 300 mm' }", "{ label: 'Lebar Efektif', value: '905 mm' }"],
  ["{ label: 'Celah Ventilasi', value: '25 mm' }", "{ label: 'Tinggi Gelombang', value: '40 mm' }"],
  ["{ label: 'Tebal Standar', value: '0.40 – 0.70 mm' }", "{ label: 'Tebal Standar', value: '0.30 – 0.60 mm' }"],
  ["{ label: 'Lebar Efektif Modul', value: '200 mm – 300 mm per Panel' }", "{ label: 'Lebar Efektif', value: '905 mm' }"],
  ["{ label: 'Bukaan Ventilasi', value: 'Kisi-Kisi Sirkulasi Udara Terarah (Louvered Gap)' }", "{ label: 'Tinggi Gelombang', value: '40 mm' }"],
  ["{ label: 'Ketebalan Lembaran', value: '0.40 mm – 0.70 mm (BMT / TCT)' }", "{ label: 'Ketebalan Lembaran', value: '0.30 mm – 0.60 mm (BMT / TCT)' }"],
  ["name: 'Airclad 200',", "name: 'Airclad 905',"],
  ["code: 'AIRCLAD-200',", "code: 'AIRCLAD-905',"],
  ["lebarEfektif: '200 mm',", "lebarEfektif: '905 mm',"],
  ["tinggiGelombang: '25 mm (Celah Kisi)',", "tinggiGelombang: '40 mm',"]
]);

// 15. Pintu Ruangan
patch('usePintuRuanganProduct.ts', [
  ["{ label: 'Tebal Daun Pintu', value: '0.40 - 0.45 mm' }", "{ label: 'Dimensi Standar', value: '90 × 210 cm (Custom)' }"],
  ["{ label: 'Tebal Kusen Pintu', value: '0.60 - 0.70 mm' }", "{ label: 'Tebal Daun Pintu', value: '0.55 mm' }"],
  ["{ label: 'Standar Mutu SNI', value: 'SNI 4096:2007' }", "{ label: 'Tebal Kusen Pintu', value: '0.60 - 0.70 mm' }"]
]);

// 16. Pintu KM
patch('usePintuKMProduct.ts', [
  ["{ label: 'Ketahanan Air', value: '100% Waterproof' }", "{ label: 'Dimensi Standar', value: '70 × 200 cm (Custom)' }"],
  ["{ label: 'Tebal Daun Pintu', value: '0.40 - 0.45 mm' }", "{ label: 'Tebal Daun Pintu', value: '0.35 mm' }"],
  ["{ label: 'Standar Mutu SNI', value: 'SNI 4096:2007' }", "{ label: 'Ketahanan Air', value: '100% Waterproof' }"]
]);

// 17. Pintu (Dimensions in models)
patch('usePintuProduct.ts', [
  ["dimensions: '800 × 2000 mm / 900 × 2100 mm'", "dimensions: '90 × 210 cm (Custom)'"],
  ["dimensions: '700 × 2000 mm / 800 × 2000 mm'", "dimensions: '70 × 200 cm (Custom)'"]
]);

// 18. Talang
patch('useTalangProduct.ts', [
  ["{ label: 'Tinggi', value: '87 mm' }", "{ label: 'Tinggi', value: '83 mm' }"]
]);

// 19. Louvre
patch('useLouvreProduct.ts', [
  ["value: '0.35 – 0.60 mm',", "value: '0.35 – 0.50 mm',"]
]);

console.log('\n=== ALL COMPOSABLES AUDITED AND SYNCHRONIZED ===');
