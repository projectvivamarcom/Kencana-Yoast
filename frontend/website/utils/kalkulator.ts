/**
 * Calculation formulas for Kalkulator Baja Ringan Kencana
 */

import type {
  RoofInputs,
  MaterialCostConfig,
  CalculationResults,
  ParaParaInputs,
  ParaParaResults,
  FuringInputs,
  FuringResults,
  AtapInputs,
  AtapResults
} from '~/types/kalkulator';

import { SLOPE_ANGLE_COS_MAP } from '~/types/kalkulator';
import { hitungFixing, profilDidukung } from './fixingCalc';

export function calculateRoofEstimates(
  inputs: RoofInputs,
  prices: MaterialCostConfig
): CalculationResults {
  const { roofType, lebarAtap, panjangAtap, sudutKemiringan, overstek } = inputs;
  const cosAngle = SLOPE_ANGLE_COS_MAP[sudutKemiringan] || 0.866;

  let volumeAtap = 0;
  if (roofType === 'Pelana') {
    volumeAtap = ((lebarAtap + 2 * overstek) * (panjangAtap + 2 * overstek)) / cosAngle;
  } else {
    volumeAtap = (((lebarAtap + 2 * overstek) * (panjangAtap + 2 * overstek)) / cosAngle) * 1.08;
  }

  const jumlahKanalC = (volumeAtap * 4) / 6;
  const jumlahKanalCRounded = Math.round(jumlahKanalC);

  const jumlahReng = jumlahKanalC * 1.2;
  const jumlahRengRounded = Math.round(jumlahReng);

  const jumlahSekrup = Math.round(volumeAtap * 20);

  const biayaKanalC = jumlahKanalCRounded * prices.hargaKanalC;
  const biayaReng = jumlahRengRounded * prices.hargaReng;
  const biayaSekrup = jumlahSekrup * prices.hargaSekrup;
  const totalSemua = biayaKanalC + biayaReng + biayaSekrup;

  return {
    volumeAtap: Number(volumeAtap.toFixed(2)),
    jumlahKanalC: Number(jumlahKanalC.toFixed(2)),
    jumlahKanalCRounded,
    jumlahReng: Number(jumlahReng.toFixed(2)),
    jumlahRengRounded,
    jumlahSekrup,
    biayaKanalC: Math.round(biayaKanalC),
    biayaReng: Math.round(biayaReng),
    biayaSekrup: Math.round(biayaSekrup),
    totalSemua: Math.round(totalSemua)
  };
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

export function formatNumber(value: number | undefined | null, decimals = 0): string {
  if (value === undefined || value === null || isNaN(value)) return '0';
  const roundedClean = Math.abs(value - Math.round(value)) < 1e-7 ? Math.round(value) : value;
  const isInteger = Number.isInteger(roundedClean);
  const maxDec = decimals > 0 ? decimals : (isInteger ? 0 : 2);

  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDec
  }).format(roundedClean);
}

export const ATAP_PROFILES = [
  { value: 'ECOTRIM', label: 'ECOTRIM (Lebar Efektif: 1060 mm)' },
  { value: 'ECONINE', label: 'ECONINE (Lebar Efektif: 765 mm)' },
  { value: 'ECOSPAN', label: 'ECOSPAN (Lebar Efektif: 1000 mm)' },
  { value: 'KR3760', label: 'KR3 760' },
  { value: 'KR3 800', label: 'KR-3 (800)' },
  { value: 'KR5', label: 'KR5 750' },
  { value: 'KR9', label: 'KR9 680' },
  { value: 'KR10', label: 'KR10 760' },
  { value: 'KR12', label: 'KR12 930' },
  { value: 'GELBUL', label: 'Gelombang Bulat (Lebar Efektif: 750 mm)' },
  { value: 'TRIMLOCK', label: 'TRIMLOCK (Lebar Efektif: 760 mm)' },
  { value: 'ECOSNAP', label: 'ECOSNAP (Lebar Efektif: 445 mm)' },
  { value: 'ECOCLIP 690', label: 'ECOCLIP 690' },
  { value: 'ECOCLIP 1000', label: 'ECOCLIP 1000' },
  { value: 'UPVC', label: 'uPVC (Lebar Efektif: 750 mm)' }
];

export function getAtapProfileLabel(value?: string): string {
  if (!value) return 'KR5 750';
  const found = ATAP_PROFILES.find(
    (item) => item.value === value || item.label === value || item.value.toLowerCase() === value.toLowerCase()
  );
  if (found) return found.label;

  const normVal = value.toUpperCase().replace(/[-\s]/g, '');
  const foundNorm = ATAP_PROFILES.find(
    (item) => item.value.toUpperCase().replace(/[-\s]/g, '') === normVal
  );
  if (foundNorm) return foundNorm.label;

  return value;
}

export function calculateParaParaEstimates(inputs: ParaParaInputs): ParaParaResults {
  const { tipeParaPara, panjangArea, lebarArea, jarakSpasi, jarakHanger } = inputs;
  const fieldname5 = tipeParaPara === '30x54' ? 1 : 2;
  const fieldname6 = panjangArea;
  const fieldname7 = lebarArea;
  const fieldname8 = jarakSpasi;
  const fieldname9 = jarakHanger;

  let fieldname15 = 0;
  if (fieldname7 > 0) {
    if (fieldname8 === 0) {
      fieldname15 = (23 * (fieldname7 / 1000)) + ((fieldname7 / 1000) - 1);
    } else if (fieldname8 === 1) {
      fieldname15 = (12 * (fieldname7 / 1000)) + ((fieldname7 / 1000) - 1);
    } else if (fieldname8 === 2) {
      fieldname15 = (8 * (fieldname7 / 1000)) + ((fieldname7 / 1000) - 1);
    } else {
      fieldname15 = (6 * (fieldname7 / 1000)) + ((fieldname7 / 1000) - 1);
    }
  }

  const fieldname11 = (fieldname5 === 1 || fieldname5 === 2) ? fieldname15 : 0;
  const fieldname13 = fieldname6 / 1000;
  const fieldname16 = fieldname15 * (fieldname6 / 1000);
  const fieldname17 = fieldname15 * 2;

  const fieldname18 = fieldname9 > 0
    ? Math.ceil(Math.max(0, (fieldname6 - 300)) / fieldname9) + 1
    : 0;

  const fieldname14 = fieldname7 / 1000;
  const fieldname20 = fieldname18 > 0 ? fieldname18 * fieldname14 : 0;
  const fieldname21 = fieldname9 > 0 ? Math.ceil(Math.max(0, fieldname7 / fieldname9)) * fieldname18 + 1 : 0;
  const fieldname22 = fieldname9 > 0 ? Math.ceil(Math.max(0, fieldname7 / fieldname9)) * fieldname18 + 1 : 0;

  const area = (panjangArea / 1000) * (lebarArea / 1000);

  return {
    jumlahParaPara: Math.round(fieldname11),
    panjangParaPara: Number(fieldname13.toFixed(2)),
    totalPanjangParaPara: Number(fieldname16.toFixed(2)),
    jumlahTutupParaPara: Math.round(fieldname17),
    jumlahHanger: Math.round(fieldname18),
    panjangHanger: Number(fieldname14.toFixed(2)),
    totalPanjangHanger: Number(fieldname20.toFixed(2)),
    braketL: Math.round(fieldname21),
    tieRod: Math.round(fieldname22),
    area: Number(area.toFixed(2))
  };
}

export function calculateFuringEstimates(inputs: FuringInputs): FuringResults {
  const { tipeFuring, panjangArea, lebarArea, jarakFuring, tebalFuring, jarakHanger, beratPlafon } = inputs;

  const fieldname1 = tipeFuring === '33x15' ? 1 : 2;
  const fieldname2 = panjangArea;
  const fieldname3 = lebarArea;
  const fieldname4 = jarakFuring;
  const fieldname5 = Math.round(tebalFuring * 100) / 100;
  const fieldname6 = jarakHanger;
  const fieldname7 = beratPlafon;

  const fieldname32 = fieldname3 / 10;
  const fieldname33 = Math.ceil(fieldname2 / fieldname4 + 1);
  const fieldname34 = fieldname32 * fieldname33;
  const fieldname39 = fieldname34 / 100;

  const fieldname35 = fieldname2 / 10;
  const fieldname36 = Math.ceil(fieldname3 / fieldname6 + 1);
  const fieldname37 = fieldname35 * fieldname36;
  const fieldname38 = fieldname37 / 100;

  const fieldname30 = fieldname33 * fieldname36;
  const fieldname31 = fieldname30;

  const fieldname42 = 200000;

  let fieldname45_val = 0;
  if (fieldname1 === 1) {
    if (fieldname5 === 0.35) fieldname45_val = 1006.9330;
    else if (fieldname5 === 0.40) fieldname45_val = 1174.8626;
    else if (fieldname5 === 0.45) fieldname45_val = 1342.8418;
    else if (fieldname5 === 0.50) fieldname45_val = 1510.8776;
    else if (fieldname5 === 0.55) fieldname45_val = 1678.9773;
    else fieldname45_val = 1847.1477;
  } else {
    if (fieldname5 === 0.35) fieldname45_val = 1117.8729;
    else if (fieldname5 === 0.40) fieldname45_val = 1304.2990;
    else if (fieldname5 === 0.45) fieldname45_val = 1490.7777;
    else if (fieldname5 === 0.50) fieldname45_val = 1677.3166;
    else if (fieldname5 === 0.55) fieldname45_val = 1863.9231;
    else fieldname45_val = 2050.6048;
  }

  let fieldname46_val = 0;
  if (fieldname1 === 1) {
    if (fieldname5 === 0.35) fieldname46_val = 0.21113;
    else if (fieldname5 === 0.40) fieldname46_val = 0.244885;
    else if (fieldname5 === 0.45) fieldname46_val = 0.278640;
    else if (fieldname5 === 0.50) fieldname46_val = 0.312395;
    else if (fieldname5 === 0.55) fieldname46_val = 0.346150;
    else fieldname46_val = 0.379905;
  } else {
    if (fieldname5 === 0.35) fieldname46_val = 0.2283150;
    else if (fieldname5 === 0.40) fieldname46_val = 0.2648175;
    else if (fieldname5 === 0.45) fieldname46_val = 0.3013200;
    else if (fieldname5 === 0.50) fieldname46_val = 0.3378225;
    else if (fieldname5 === 0.55) fieldname46_val = 0.3743250;
    else fieldname46_val = 0.4108275;
  }

  const fieldname48 = (fieldname46_val + (fieldname7 * fieldname4 / 1000));
  const fieldname49 = (fieldname48 * 0.009807);

  const fieldname50 = fieldname6 / 240;
  const fieldname51 = fieldname6 / 180;
  const fieldname55 = fieldname6 / 120;

  let fieldname56_val = 0;
  if (fieldname50 > 0 && fieldname51 > 0 && fieldname55 > 0) {
    fieldname56_val = Math.min(fieldname50, fieldname51, fieldname55);
  }

  let fieldname27 = 0;
  if (fieldname49 && fieldname6 && fieldname42 && fieldname45_val) {
    fieldname27 = (0.0069 * fieldname49 * Math.pow(fieldname6, 4)) / (fieldname42 * fieldname45_val * 0.7);
  }

  const statusIzin: '🟢 AMAN' | '🔴 BAHAYA' = (fieldname27 <= fieldname56_val) ? '🟢 AMAN' : '🔴 BAHAYA';

  return {
    panjangArea,
    lebarArea,
    jarakFuring,
    tebalFuring,
    jarakHanger,
    beratPlafon,
    lendutanMaksimum: Number(fieldname27.toFixed(4)),
    izin: Number(fieldname56_val.toFixed(4)),
    statusIzin,
    qd: Number(fieldname46_val.toFixed(7)),
    bebanQ: Number(fieldname49.toFixed(12)),
    jumlahBracketL: fieldname30,
    jumlahTieRod: fieldname31,
    panjangFuringCm: fieldname32,
    jumlahBatangFuring: fieldname33,
    totalPanjangFuringCm: fieldname34,
    panjangHangerCm: fieldname35,
    jumlahBatangHanger: fieldname36,
    totalPanjangHangerCm: fieldname37,
    totalPanjangHangerM: Number(fieldname38.toFixed(2)),
    totalPanjangFuringM: Number(fieldname39.toFixed(2))
  };
}

export function calculateAtapEstimates(inputs: AtapInputs): AtapResults {
  const { jenisAtap, panjangAtap, lebarAtap, modelAtap, jumlahGording } = inputs;

  const dataLebarEfektif: Record<string, number> = {
    'ECOTRIM': 1.06, 'ECOSPAN': 1.00, 'ECOCLIP 1000': 1.00, 'KR12': 0.93,
    'ECONINE': 0.765, 'TRIMLOCK': 0.76, 'KR10': 0.76, 'KR3760': 0.76,
    'KR5': 0.75, 'GELBUL': 0.75, 'UPVC': 0.75, 'KR3 800': 0.80,
    'KR9': 0.68, 'ECOCLIP 690': 0.69, 'ECOSNAP': 0.445
  };

  const upperInput = jenisAtap.toUpperCase().trim();
  let lebarEfektif = 0.75;
  if (dataLebarEfektif[upperInput] !== undefined) {
    lebarEfektif = dataLebarEfektif[upperInput];
  } else {
    const normalizedInput = upperInput.replace(/[-\s]/g, '');
    for (const key of Object.keys(dataLebarEfektif)) {
      if (key.toUpperCase().replace(/[-\s]/g, '') === normalizedInput) {
        lebarEfektif = dataLebarEfektif[key];
        break;
      }
    }
  }

  const faktorModel = (modelAtap.toLowerCase() === 'pelana') ? 2 : 1;
  const jumlahLembarDesimal = (lebarAtap / lebarEfektif) * faktorModel;
  const totalMeterDesimal = jumlahLembarDesimal * panjangAtap;

  const jumlahLembarOrder = Math.ceil(jumlahLembarDesimal);
  const totalMeterOrder = Math.ceil(totalMeterDesimal);

  const upperJenis = jenisAtap.toUpperCase().replace(/[-\s]/g, '');
  const strapProducts = ['ECOCLIP 1000', 'ECOCLIP 690', 'ECOSNAP'].map(p => p.toUpperCase().replace(/[-\s]/g, ''));

  let fixingStrapNum = 0;
  if (strapProducts.includes(upperJenis) || profilDidukung(jenisAtap)) {
    // Rumus baru sesuai Excel: Jumlah Gording × Jumlah Lembar (semua sisi), ceil
    // Jika jumlahGording belum diisi, kembali ke 0 (user belum isi input)
    const gordingVal = jumlahGording && jumlahGording >= 1 ? Number(jumlahGording) : 0;
    if (gordingVal > 0) {
      const hasil = hitungFixing(jenisAtap, lebarAtap, faktorModel, gordingVal);
      fixingStrapNum = hasil !== null ? hasil : 0;
    }
  }

  const jumlahReng = Math.ceil(panjangAtap / 1.2) + 1;
  let jumlahSekrup = 0;
  if (strapProducts.includes(upperJenis)) {
    jumlahSekrup = Math.ceil(fixingStrapNum * 2);
  } else {
    jumlahSekrup = Math.ceil(jumlahLembarOrder * jumlahReng * 3);
  }

  return {
    panjangAtap,
    lebarAtap,
    modelAtap,
    lebarEfektif,
    lembarDesimal: Number(jumlahLembarDesimal.toFixed(2)),
    totalLembarDesimal: Number(jumlahLembarDesimal.toFixed(2)),
    jumlahLembarSatuSisi: Math.ceil(jumlahLembarDesimal / faktorModel),
    totalLembarOrder: jumlahLembarOrder,
    meterLariDesimal: Number(totalMeterDesimal.toFixed(2)),
    totalMeterOrder,
    fixingStrap: fixingStrapNum,
    jumlahSekrup
  };
}