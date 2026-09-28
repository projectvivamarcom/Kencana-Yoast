/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  RoofInputs, 
  MaterialCostConfig, 
  CalculationResults, 
  SLOPE_ANGLE_COS_MAP,
  ParaParaInputs,
  ParaParaPrices,
  ParaParaResults,
  FuringInputs,
  FuringPrices,
  FuringResults,
  AtapInputs,
  AtapPrices,
  AtapResults
} from './types';

/**
 * Perform steel roof estimates based on user inputs and material prices
 */
export function calculateRoofEstimates(
  inputs: RoofInputs,
  prices: MaterialCostConfig
): CalculationResults {
  const { roofType, lebarAtap, panjangAtap, sudutKemiringan, overstek } = inputs;
  
  // Get cosine of the angle
  const cosAngle = SLOPE_ANGLE_COS_MAP[sudutKemiringan] || 0.866; // fallback to 30 deg

  let volumeAtap = 0;

  if (roofType === 'Pelana') {
    // Formula Pelana: ((Lebar + 2*Overstek) * (Panjang + 2*Overstek)) / CosAngle
    volumeAtap = ((lebarAtap + 2 * overstek) * (panjangAtap + 2 * overstek)) / cosAngle;
  } else {
    // Formula Limas: (((Lebar + 2*Overstek) * (Panjang + 2*Overstek)) / CosAngle) * 1.08
    volumeAtap = (((lebarAtap + 2 * overstek) * (panjangAtap + 2 * overstek)) / cosAngle) * 1.08;
  }

  // Jumlah Kanal C (Batang): (Volume Atap * 4) / 6
  const jumlahKanalC = (volumeAtap * 4) / 6;
  const jumlahKanalCRounded = Math.round(jumlahKanalC);

  // Jumlah Reng (Batang): Jumlah Kanal C * 1.2
  const jumlahReng = jumlahKanalC * 1.2;
  const jumlahRengRounded = Math.round(jumlahReng);

  // Jumlah Sekrup (Buah): Volume Atap * 20
  const jumlahSekrup = Math.round(volumeAtap * 20);

  // Biaya Material Kanal C (Rp): Jumlah Batang Kanal C * hargaKanalC
  const biayaKanalC = jumlahKanalCRounded * prices.hargaKanalC;

  // Biaya Material Reng (Rp): Jumlah Batang Reng * hargaReng
  const biayaReng = jumlahRengRounded * prices.hargaReng;

  // Biaya Material Sekrup (Rp): Jumlah Sekrup * hargaSekrup
  const biayaSekrup = jumlahSekrup * prices.hargaSekrup;

  // TOTAL SEMUA (Rp)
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
    totalSemua: Math.round(totalSemua),
  };
}

/**
 * Format number as Indonesian Rupiah (Rp)
 */
export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

/**
 * Format numbers beautifully
 */
export function formatNumber(value: number, decimals = 0): string {
  if (value === undefined || value === null || isNaN(value)) return '0';
  
  // Clean floating point precision issues like 160.00000000000003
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
  { value: 'KR3760', label: 'KR-3 (760)' },
  { value: 'KR3 800', label: 'KR-3 (800)' },
  { value: 'KR5', label: 'KR-5 (750)' },
  { value: 'KR9', label: 'KR-9 (680)' },
  { value: 'KR10', label: 'KR-10 (760)' },
  { value: 'KR12', label: 'KR-12 (930)' },
  { value: 'GELBUL', label: 'Gelombang Bulat (Lebar Efektif: 750 mm)' },
  { value: 'TRIMLOCK', label: 'TRIMLOCK (Lebar Efektif: 760 mm)' },
  { value: 'ECOSNAP', label: 'ECOSNAP (Lebar Efektif: 445 mm)' },
  { value: 'ECOCLIP 690', label: 'ECOCLIP 690' },
  { value: 'ECOCLIP 1000', label: 'ECOCLIP 1000' },
  { value: 'UPVC', label: 'uPVC (Lebar Efektif: 750 mm)' },
];

export function getAtapProfileLabel(value?: string): string {
  if (!value) return 'KR-5 (750)';
  const found = ATAP_PROFILES.find(
    (item) => item.value === value || item.label === value || item.value.toLowerCase() === value.toLowerCase()
  );
  if (found) return found.label;

  const normVal = value.toUpperCase().replace(/[-\s]/g, "");
  const foundNorm = ATAP_PROFILES.find(
    (item) => item.value.toUpperCase().replace(/[-\s]/g, "") === normVal
  );
  if (foundNorm) return foundNorm.label;

  return value;
}

/**
 * Perform Para-Para (Hollow/Grid Structure) estimates
 */
export function calculateParaParaEstimates(
  inputs: ParaParaInputs,
  prices?: any
): ParaParaResults {
  const { tipeParaPara, panjangArea, lebarArea, jarakSpasi, jarakHanger } = inputs;

  const fieldname5 = tipeParaPara === '30x54' ? 1 : 2; // Tipe Para-Para (1 = 30x54, 2 = 30x79)
  const fieldname6 = panjangArea; // Panjang Area (mm)
  const fieldname7 = lebarArea; // Lebar Area (mm)
  const fieldname8 = jarakSpasi; // Jarak Spasi (0,1,2,3)
  const fieldname9 = jarakHanger; // Jarak Hanger (mm)

  // fieldname15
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

  // fieldname11 (jumlahParaPara)
  const fieldname11 = (fieldname5 === 1 || fieldname5 === 2) ? fieldname15 : 0;

  // fieldname13 (panjangParaPara)
  const fieldname13 = fieldname6 / 1000;

  // fieldname16 (totalPanjangParaPara)
  const fieldname16 = fieldname15 * (fieldname6 / 1000);

  // fieldname17 (jumlahTutupParaPara)
  const fieldname17 = fieldname15 * 2;

  // fieldname18 (jumlahHanger)
  const fieldname18 = fieldname9 > 0
    ? Math.ceil(Math.max(0, (fieldname6 - 300)) / fieldname9) + 1
    : 0;

  // fieldname14 (panjangHanger)
  const fieldname14 = fieldname7 / 1000;

  // fieldname20 (totalPanjangHanger)
  const fieldname20 = fieldname18 > 0
    ? fieldname18 * fieldname14
    : 0;

  // fieldname21 (braketL)
  const fieldname21 = fieldname9 > 0
    ? Math.ceil(Math.max(0, fieldname7 / fieldname9)) * fieldname18 + 1
    : 0;

  // fieldname22 (tieRod)
  const fieldname22 = fieldname9 > 0
    ? Math.ceil(Math.max(0, fieldname7 / fieldname9)) * fieldname18 + 1
    : 0;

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

/**
 * Perform Furing (Ceiling Framework) estimates
 */
export function calculateFuringEstimates(
  inputs: FuringInputs,
  prices?: any
): FuringResults {
  const { tipeFuring, panjangArea, lebarArea, jarakFuring, tebalFuring, jarakHanger, beratPlafon } = inputs;
  
  const fieldname1 = tipeFuring === '33x15' ? 1 : 2;
  const fieldname2 = panjangArea;
  const fieldname3 = lebarArea;
  const fieldname4 = jarakFuring;
  const fieldname5 = Math.round(tebalFuring * 100) / 100;
  const fieldname6 = jarakHanger;
  const fieldname7 = beratPlafon;

  // ======================================================
  // FURING CALCULATOR - PART 1
  // ======================================================
  const fieldname32 = fieldname3 / 10; // panjangFuringCm
  const fieldname33 = Math.ceil(fieldname2 / fieldname4 + 1); // jumlahBatangFuring (baris/batang)
  const fieldname34 = fieldname32 * fieldname33; // totalPanjangFuringCm
  const fieldname39 = fieldname34 / 100; // totalPanjangFuringM
  
  const fieldname35 = fieldname2 / 10; // panjangHangerCm
  const fieldname36 = Math.ceil(fieldname3 / fieldname6 + 1); // jumlahBatangHanger
  const fieldname37 = fieldname35 * fieldname36; // totalPanjangHangerCm
  const fieldname38 = fieldname37 / 100; // totalPanjangHangerM

  const fieldname30 = Math.ceil(
    Math.round(
      (
        ((fieldname2 / 10) / 120 + 1)
        *
        ((fieldname3 / fieldname6) + 1)
      ) * 1000
    ) / 1000
  );

  const fieldname31 = fieldname30; // fieldname31 is identical to fieldname30

  // ======================================================
  // FURING CALCULATOR - PART 2
  // ======================================================
  const fieldname40 = 550;
  const fieldname41 = 550;
  const fieldname42 = 200000;

  let fieldname43_val = 0;
  if (fieldname1 === 1) {
    if (fieldname5 === 0.35) fieldname43_val = 0.30;
    else if (fieldname5 === 0.40) fieldname43_val = 0.35;
    else if (fieldname5 === 0.45) fieldname43_val = 0.40;
    else if (fieldname5 === 0.50) fieldname43_val = 0.45;
    else if (fieldname5 === 0.55) fieldname43_val = 0.50;
    else if (fieldname5 === 0.60) fieldname43_val = 0.55;
  } else if (fieldname1 === 2) {
    if (fieldname5 === 0.35) fieldname43_val = 0.30;
    else if (fieldname5 === 0.40) fieldname43_val = 0.35;
    else if (fieldname5 === 0.45) fieldname43_val = 0.40;
    else if (fieldname5 === 0.50) fieldname43_val = 0.45;
    else if (fieldname5 === 0.55) fieldname43_val = 0.50;
    else if (fieldname5 === 0.60) fieldname43_val = 0.55;
  }
  const fieldname43 = fieldname43_val.toFixed(2);

  let fieldname44_val = 0;
  if (fieldname1 === 1) {
    if (fieldname5 === 0.35) fieldname44_val = 25.80;
    else if (fieldname5 === 0.40) fieldname44_val = 30.10;
    else if (fieldname5 === 0.45) fieldname44_val = 34.40;
    else if (fieldname5 === 0.50) fieldname44_val = 38.70;
    else if (fieldname5 === 0.55) fieldname44_val = 43.00;
    else if (fieldname5 === 0.60) fieldname44_val = 47.30;
  } else if (fieldname1 === 2) {
    if (fieldname5 === 0.35) fieldname44_val = 27.90;
    else if (fieldname5 === 0.40) fieldname44_val = 32.55;
    else if (fieldname5 === 0.45) fieldname44_val = 37.20;
    else if (fieldname5 === 0.50) fieldname44_val = 41.85;
    else if (fieldname5 === 0.55) fieldname44_val = 46.50;
    else if (fieldname5 === 0.60) fieldname44_val = 51.15;
  }
  const fieldname44 = fieldname44_val.toFixed(7);

  let fieldname45_val = 0;
  if (fieldname1 === 1) {
    if (fieldname5 === 0.35) fieldname45_val = 1006.9330;
    else if (fieldname5 === 0.40) fieldname45_val = 1174.8626;
    else if (fieldname5 === 0.45) fieldname45_val = 1342.8418;
    else if (fieldname5 === 0.50) fieldname45_val = 1510.8776;
    else if (fieldname5 === 0.55) fieldname45_val = 1678.9773;
    else if (fieldname5 === 0.60) fieldname45_val = 1847.1477;
  } else if (fieldname1 === 2) {
    if (fieldname5 === 0.35) fieldname45_val = 1117.8729;
    else if (fieldname5 === 0.40) fieldname45_val = 1304.2990;
    else if (fieldname5 === 0.45) fieldname45_val = 1490.7777;
    else if (fieldname5 === 0.50) fieldname45_val = 1677.3166;
    else if (fieldname5 === 0.55) fieldname45_val = 1863.9231;
    else if (fieldname5 === 0.60) fieldname45_val = 2050.6048;
  }
  const fieldname45 = fieldname45_val.toFixed(7);

  let fieldname46_val = 0;
  if (fieldname1 === 1) {
    if (fieldname5 === 0.35) fieldname46_val = 0.21113;
    else if (fieldname5 === 0.40) fieldname46_val = 0.244885;
    else if (fieldname5 === 0.45) fieldname46_val = 0.278640;
    else if (fieldname5 === 0.50) fieldname46_val = 0.312395;
    else if (fieldname5 === 0.55) fieldname46_val = 0.346150;
    else if (fieldname5 === 0.60) fieldname46_val = 0.379905;
  } else if (fieldname1 === 2) {
    if (fieldname5 === 0.35) fieldname46_val = 0.2283150;
    else if (fieldname5 === 0.40) fieldname46_val = 0.2648175;
    else if (fieldname5 === 0.45) fieldname46_val = 0.3013200;
    else if (fieldname5 === 0.50) fieldname46_val = 0.3378225;
    else if (fieldname5 === 0.55) fieldname46_val = 0.3743250;
    else if (fieldname5 === 0.60) fieldname46_val = 0.4108275;
  }
  const fieldname46 = fieldname46_val.toFixed(7);

  // ======================================================
  // FURING CALCULATOR - PART 3
  // ======================================================
  const fieldname48 = (Number(fieldname46) + (fieldname7 * fieldname4 / 1000)).toFixed(4);
  const fieldname49 = (Number(fieldname48) * 0.009807).toFixed(12);

  const fieldname50 = fieldname6 / 240;
  const fieldname51 = fieldname6 / 180;
  const fieldname55 = fieldname6 / 120;

  let fieldname56_val = 0;
  if (fieldname50 > 0 && fieldname51 > 0 && fieldname55 > 0) {
    fieldname56_val = Math.min(fieldname50, fieldname51, fieldname55);
  }
  const fieldname56 = fieldname56_val.toFixed(4);

  const fieldname57 = fieldname45;
  const fieldname58 = fieldname1 === 2 ? 200 + (fieldname5 * 100) : 100 + (fieldname5 * 100);
  const fieldname60 = fieldname4 / 1000;
  const fieldname61 = (fieldname7 * fieldname60).toFixed(3);

  // ======================================================
  // FURING CALCULATOR - PART 4
  // ======================================================
  let fieldname27 = "0.0000";
  if (fieldname49 && fieldname6 && fieldname42 && fieldname45) {
    fieldname27 = (
      0.0069 *
      parseFloat(fieldname49) *
      Math.pow(fieldname6, 4) /
      (
        fieldname42 *
        parseFloat(fieldname45) *
        0.7
      )
    ).toFixed(4);
  }

  let fieldname29 = "AMAN (OK)";
  if (fieldname27 && fieldname56) {
    if (parseFloat(fieldname27) <= parseFloat(fieldname56)) {
      fieldname29 = "AMAN (OK)";
    } else {
      fieldname29 = "BAHAYA !!!";
    }
  }

  const statusIzin: '🟢 AMAN' | '🔴 BAHAYA' = fieldname29 === "AMAN (OK)" ? '🟢 AMAN' : '🔴 BAHAYA';

  return {
    panjangArea,
    lebarArea,
    jarakFuring,
    tebalFuring,
    jarakHanger,
    beratPlafon,
    
    lendutanMaksimum: Number(parseFloat(fieldname27).toFixed(4)),
    izin: Number(parseFloat(fieldname56).toFixed(4)),
    statusIzin,
    
    qd: Number(fieldname46),
    bebanQ: Number(parseFloat(fieldname49).toFixed(12)),
    
    jumlahBracketL: fieldname30,
    jumlahTieRod: fieldname31,
    panjangFuringCm: fieldname32,
    jumlahBatangFuring: fieldname33,
    totalPanjangFuringCm: fieldname34,
    panjangHangerCm: fieldname35,
    jumlahBatangHanger: fieldname36,
    totalPanjangHangerCm: fieldname37,
    totalPanjangHangerM: Number(fieldname38),
    totalPanjangFuringM: Number(fieldname39)
  };
}

/**
 * Perform Kebutuhan Atap (Roof Sheeting) estimates based on user inputs and prices
 */
export function calculateAtapEstimates(
  inputs: AtapInputs,
  prices: AtapPrices
): AtapResults {
  const { jenisAtap, panjangAtap, lebarAtap, modelAtap } = inputs;
  
  const dataLebarEfektif: Record<string, number> = {
    "ECOTRIM": 1.06, "ECOSPAN": 1.00, "ECOCLIP 1000": 1.00, "KR12": 0.93,
    "ECONINE": 0.765, "TRIMLOCK": 0.76, "KR10": 0.76, "KR3760": 0.76,
    "KR5": 0.75, "GELBUL": 0.75, "UPVC": 0.75, "KR3 800": 0.80,
    "KR9": 0.68, "ECOCLIP 690": 0.69, "ECOSNAP": 0.445
  };

  // Resolve lebar efektif with fallbacks for dashes and spaces
  const findLebarEfektif = (input: string): number => {
    const upperInput = input.toUpperCase().trim();
    // 1. Direct match
    if (dataLebarEfektif[upperInput] !== undefined) {
      return dataLebarEfektif[upperInput];
    }
    // 2. Normalised match (e.g. KR-5 to KR5, ECOCLIP-1000 to ECOCLIP 1000)
    const normalizedInput = upperInput.replace(/[-\s]/g, "");
    for (const key of Object.keys(dataLebarEfektif)) {
      const normalizedKey = key.toUpperCase().replace(/[-\s]/g, "");
      if (normalizedKey === normalizedInput) {
        return dataLebarEfektif[key];
      }
    }
    return 0.75; // fallback
  };

  const lebarEfektif = findLebarEfektif(jenisAtap);
  const faktorModel = (modelAtap.toLowerCase() === "pelana") ? 2 : 1;

  // 1. Hitung nilai desimal murni terlebih dahulu
  const jumlahLembarDesimal = (lebarAtap / lebarEfektif) * faktorModel;
  const totalMeterDesimal = jumlahLembarDesimal * panjangAtap;

  // 2. Lakukan ROUNDUP secara terpisah (Persis Sel B10 dan B11 di Excel)
  const jumlahLembarOrder = Math.ceil(jumlahLembarDesimal); 
  const totalMeterOrder = Math.ceil(totalMeterDesimal);     

  // 3. Logika Fixing Strap
  let fixingStrapNum = 0;
  const upperJenis = jenisAtap.toUpperCase().replace(/[-\s]/g, "");
  const strapProducts = ["ECOCLIP 1000", "ECOCLIP 690", "ECOSNAP"].map(p => p.toUpperCase().replace(/[-\s]/g, ""));
  
  if (strapProducts.includes(upperJenis)) {
    fixingStrapNum = Math.ceil(lebarAtap * jumlahLembarOrder);
  }

  // 4. Calculate Screws
  // Jarak reng / gording standar untuk atap spandek/metal adalah 1.2 meter.
  // Jumlah baris gording = Math.ceil(panjangAtap / 1.2) + 1.
  const jumlahReng = Math.ceil(panjangAtap / 1.2) + 1;
  let jumlahSekrup = 0;

  if (strapProducts.includes(upperJenis)) {
    // Untuk profil clip-lock (ECOCLIP, ECOSNAP), lembaran di-clip pada fixing strap.
    // Sekrup hanya digunakan untuk mengencangkan fixing strap ke gording - 2 sekrup per strap.
    jumlahSekrup = Math.ceil(fixingStrapNum * 2);
  } else {
    // Untuk profil biasa (sekrup langsung), dipasang 3 sekrup per lembar pada setiap baris gording.
    jumlahSekrup = Math.ceil(jumlahLembarOrder * jumlahReng * 3);
  }

  // 5. Costing calculations
  const biayaAtap = Math.round(totalMeterOrder * prices.hargaPerMeter);
  const biayaFixingStrap = Math.round(fixingStrapNum * prices.hargaFixingStrap);
  const biayaSekrup = Math.round(jumlahSekrup * prices.hargaSekrupAtap);
  const totalSemua = biayaAtap + biayaFixingStrap + biayaSekrup;

  return {
    panjangAtap,
    lebarAtap,
    modelAtap,
    lebarEfektif,
    lembarDesimal: jumlahLembarDesimal,
    totalLembarDesimal: jumlahLembarDesimal,
    jumlahLembarSatuSisi: Math.ceil(jumlahLembarDesimal / faktorModel),
    totalLembarOrder: jumlahLembarOrder,
    meterLariDesimal: totalMeterDesimal,
    totalMeterOrder,
    fixingStrap: fixingStrapNum,
    jumlahSekrup,
    
    biayaAtap,
    biayaFixingStrap,
    biayaSekrup,
    totalSemua
  };
}

/**
 * Generate CFF importable project JSON representation
 */
export function generateCffSchema() {
  return {
    title: "Kalkulator Baja Ringan - KENCANA Redesign",
    description: "Calculated Fields Form configuration representing the redesigned Kalkulator KENCANA",
    version: "1.0",
    fields: [
      {
        id: "fieldname13",
        type: "radio",
        label: "Model Atap",
        choices: [
          { text: "Pelana", value: "1" },
          { text: "Limas", value: "2" }
        ],
        defaultValue: "1",
        instructions: "Pilih model rancangan atap rumah Anda"
      },
      {
        id: "fieldname0",
        type: "number",
        label: "Lebar Atap (m) - Pelana",
        defaultValue: "0",
        instructions: "Lebar bentangan atap dalam satuan meter",
        dependency: "fieldname13 == 1"
      },
      {
        id: "fieldname1",
        type: "number",
        label: "Panjang Atap (m) - Pelana",
        defaultValue: "0",
        instructions: "Panjang bentangan atap dalam satuan meter",
        dependency: "fieldname13 == 1"
      },
      {
        id: "fieldname2",
        type: "dropdown",
        label: "Sudut Kemiringan (°) - Pelana",
        choices: Object.entries(SLOPE_ANGLE_COS_MAP).map(([angle, cos]) => ({
          text: `${angle}°`,
          value: String(cos)
        })),
        defaultValue: "0.866",
        instructions: "Pilih sudut kemiringan atap",
        dependency: "fieldname13 == 1"
      },
      {
        id: "fieldname4",
        type: "number",
        label: "Overstek Sisi Kiri & Kanan (m) - Pelana",
        defaultValue: "0",
        instructions: "Lebar lebihan atap di luar dinding utama",
        dependency: "fieldname13 == 1"
      },
      {
        id: "fieldname15",
        type: "number",
        label: "Lebar Atap (m) - Limas",
        defaultValue: "0",
        instructions: "Lebar bentangan atap dalam satuan meter",
        dependency: "fieldname13 == 2"
      },
      {
        id: "fieldname16",
        type: "number",
        label: "Panjang Atap (m) - Limas",
        defaultValue: "0",
        instructions: "Panjang bentangan atap dalam satuan meter",
        dependency: "fieldname13 == 2"
      },
      {
        id: "fieldname17",
        type: "dropdown",
        label: "Sudut Kemiringan (°) - Limas",
        choices: Object.entries(SLOPE_ANGLE_COS_MAP).map(([angle, cos]) => ({
          text: `${angle}°`,
          value: String(cos)
        })),
        defaultValue: "0.866",
        instructions: "Pilih sudut kemiringan atap",
        dependency: "fieldname13 == 2"
      },
      {
        id: "fieldname18",
        type: "number",
        label: "Overstek Sisi Kiri & Kanan (m) - Limas",
        defaultValue: "0",
        instructions: "Lebar lebihan atap di luar dinding utama",
        dependency: "fieldname13 == 2"
      },
      {
        id: "fieldname5",
        type: "calculated",
        label: "Volume Atap Rumah (m²)",
        equation: `if(fieldname13 == 1) {
  if(fieldname2 > 0) {
    return ((fieldname0 + 2 * fieldname4) * (fieldname1 + 2 * fieldname4)) / fieldname2;
  }
  return 0;
} else {
  if(fieldname13 == 2) {
    if(fieldname17 > 0) {
      return (((fieldname15 + 2 * fieldname18) * (fieldname16 + 2 * fieldname18)) / fieldname17) * 1.08;
    }
    return 0;
  }
  return 0;
}`,
        suffix: " m²"
      },
      {
        id: "fieldname6",
        type: "calculated",
        label: "Jumlah Kanal C (Batang)",
        equation: "(fieldname5 * 4) / 6",
        suffix: " Batang"
      },
      {
        id: "fieldname7",
        type: "calculated",
        label: "Jumlah Reng (Batang)",
        equation: "fieldname6 * 1.2",
        suffix: " Batang"
      },
      {
        id: "fieldname8",
        type: "calculated",
        label: "Jumlah Sekrup (Buah)",
        equation: "fieldname5 * 20",
        suffix: " Buah"
      },
      {
        id: "fieldname9",
        type: "calculated",
        label: "Biaya Material Kanal C (IDR)",
        equation: "ROUND(fieldname6) * 103750",
        prefix: "Rp. "
      },
      {
        id: "fieldname10",
        type: "calculated",
        label: "Biaya Material Reng (IDR)",
        equation: "ROUND(fieldname7) * 50000",
        prefix: "Rp. "
      },
      {
        id: "fieldname11",
        type: "calculated",
        label: "Biaya Material Sekrup (IDR)",
        equation: "fieldname8 * 300",
        prefix: "Rp. "
      },
      {
        id: "fieldname12",
        type: "calculated",
        label: "TOTAL SEMUA (IDR)",
        equation: "fieldname9 + fieldname10 + fieldname11",
        prefix: "Rp. "
      }
    ]
  };
}

/**
 * Generate premium Custom CSS to style CFF form elegantly inside WordPress
 */
export function generateCffCss(): string {
  return `/* Redesigned Kalkulator KENCANA (CFF Custom Theme) */
.cp_cfields {
  font-family: 'GeistDigits', 'Raleway', sans-serif !important;
  color: #1e293b !important;
  background-color: #ffffff !important;
  border-radius: 12px !important;
  padding: 24px !important;
  box-shadow: 0 4px 20px rgba(0, 25, 49, 0.08) !important;
}

/* Form Headings */
.cp_cfields legend {
  font-size: 1.125rem !important;
  font-weight: 600 !important;
  color: #001931 !important;
  border-bottom: 2px solid #e2e8f0 !important;
  padding-bottom: 8px !important;
  margin-bottom: 20px !important;
}

/* Form Fields Layout */
.cp_cfields .dfield {
  margin-bottom: 20px !important;
}

.cp_cfields label {
  display: block !important;
  font-size: 0.875rem !important;
  font-weight: 500 !important;
  color: #334155 !important;
  margin-bottom: 6px !important;
}

/* Input Fields & Dropdowns styling */
.cp_cfields input[type="text"],
.cp_cfields input[type="number"],
.cp_cfields select {
  width: 100% !important;
  height: 44px !important;
  padding: 8px 12px !important;
  font-size: 0.95rem !important;
  color: #1e293b !important;
  background-color: #f8fafc !important;
  border: 1px solid #cbd5e1 !important;
  border-radius: 8px !important;
  box-sizing: border-box !important;
  transition: all 0.25s ease !important;
}

.cp_cfields input[type="text"]:focus,
.cp_cfields input[type="number"]:focus,
.cp_cfields select:focus {
  background-color: #ffffff !important;
  border-color: #001931 !important;
  box-shadow: 0 0 0 3px rgba(0, 25, 49, 0.1) !important;
  outline: none !important;
}

/* Radio buttons with image layout */
.cp_cfields .cpcff-radio-images-container {
  display: flex !important;
  gap: 16px !important;
}

.cp_cfields .cpcff-radio-image-item {
  flex: 1 !important;
  border: 2px solid #cbd5e1 !important;
  border-radius: 8px !important;
  padding: 8px !important;
  cursor: pointer !important;
  transition: all 0.25s ease !important;
  text-align: center !important;
}

.cp_cfields .cpcff-radio-image-item.selected,
.cp_cfields .cpcff-radio-image-item:hover {
  border-color: #001931 !important;
  background-color: rgba(0, 25, 49, 0.02) !important;
}

/* Calculated Results Container */
.cp_cfields .cff-calculated-container {
  background: linear-gradient(135deg, #001931, #002e5a) !important;
  border-radius: 10px !important;
  padding: 20px !important;
  color: #ffffff !important;
  margin-top: 24px !important;
}

.cp_cfields .cff-calculated-container label {
  color: #94a3b8 !important;
}

.cp_cfields .cff-calculated-container input[readonly] {
  background: transparent !important;
  border: none !important;
  color: #ffffff !important;
  font-size: 1.5rem !important;
  font-weight: 700 !important;
  padding: 0 !important;
  height: auto !important;
}

/* Calculate button for manual Hitung Estimasi flow */
.cff-calculate-btn {
  background: #ff0000 !important;
  color: #ffffff !important;
  font-weight: 600 !important;
  padding: 12px 24px !important;
  border: none !important;
  border-radius: 8px !important;
  cursor: pointer !important;
  transition: all 0.25s ease !important;
  box-shadow: 0 4px 10px rgba(255, 0, 0, 0.25) !important;
}

.cff-calculate-btn:hover {
  background: #cc0000 !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 6px 14px rgba(255, 0, 0, 0.35) !important;
}

.cff-calculate-btn:active {
  transform: translateY(0) !important;
}`;
}
