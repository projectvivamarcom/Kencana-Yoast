/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RoofType = 'Pelana' | 'Limas';

export interface RoofInputs {
  roofType: RoofType;
  lebarAtap: number;
  panjangAtap: number;
  sudutKemiringan: number; // in degrees (e.g. 30)
  overstek: number;        // in meters
}

export interface MaterialCostConfig {
  hargaKanalC: number; // Default: Rp 103,750 per batang (btg)
  hargaReng: number;   // Default: Rp 50,000 per batang (btg)
  hargaSekrup: number; // Default: Rp 300 per screw (buah)
}

export interface CalculationResults {
  volumeAtap: number;          // m²
  jumlahKanalC: number;        // Batang (exact decimal)
  jumlahKanalCRounded: number;  // Batang (rounded up for purchase)
  jumlahReng: number;          // Batang (exact decimal)
  jumlahRengRounded: number;    // Batang (rounded up for purchase)
  jumlahSekrup: number;        // Buah
  biayaKanalC: number;         // Rp
  biayaReng: number;           // Rp
  biayaSekrup: number;         // Rp
  totalSemua: number;          // Rp
}

// Map angles to their cosine value used in the formula
export const SLOPE_ANGLE_COS_MAP: Record<number, number> = {
  15: 0.965,
  20: 0.939,
  25: 0.906,
  30: 0.866,
  35: 0.819,
  40: 0.766,
  45: 0.707,
  50: 0.642,
  55: 0.573,
  60: 0.5
};

export const DEFAULT_INPUTS: RoofInputs = {
  roofType: 'Pelana',
  lebarAtap: 8,
  panjangAtap: 12,
  sudutKemiringan: 30,
  overstek: 1.0
};

export const DEFAULT_PRICES: MaterialCostConfig = {
  hargaKanalC: 103750,
  hargaReng: 50000,
  hargaSekrup: 300
};

// 1. PARA-PARA TYPES
export interface ParaParaInputs {
  tipeParaPara: '30x54' | '30x79';
  panjangArea: number; // mm
  lebarArea: number;   // mm
  jarakSpasi: number;  // mm (0, 1, 2, 3)
  jarakHanger: number; // mm (1200 or 1500)
}

export interface ParaParaPrices {
  hargaProfil: number;
  hargaSekrup: number;
}

export interface ParaParaResults {
  jumlahParaPara: number;      // fieldname11 (batang)
  panjangParaPara: number;     // fieldname13 (m)
  totalPanjangParaPara: number;// fieldname16 (m)
  jumlahTutupParaPara: number; // fieldname17 (pcs)
  jumlahHanger: number;        // fieldname18 (batang)
  panjangHanger: number;       // fieldname19 (m)
  totalPanjangHanger: number;  // fieldname20 (m)
  braketL: number;             // fieldname21 (pcs)
  tieRod: number;              // fieldname22 (pcs)
  area: number;                // m2
}

export const DEFAULT_PARAPARA_INPUTS: ParaParaInputs = {
  tipeParaPara: '30x54',
  panjangArea: 4000,
  lebarArea: 3000,
  jarakSpasi: 0,
  jarakHanger: 1200
};

export const DEFAULT_PARAPARA_PRICES: ParaParaPrices = {
  hargaProfil: 65000,
  hargaSekrup: 300
};

// 3. FURING TYPES
export interface FuringInputs {
  tipeFuring: '33x15' | '35x15';
  panjangArea: number; // mm
  lebarArea: number;   // mm
  jarakFuring: number; // mm (600 or 1200)
  tebalFuring: number; // mm (e.g. 0.35, 0.40, 0.45, 0.50, 0.55, 0.60)
  jarakHanger: number; // mm (600 or 1200)
  beratPlafon: number; // kg
}

export interface FuringPrices {
  hargaFuringChannel: number;
  hargaWallAngle: number;
  hargaSekrupFuring: number;
}

export interface FuringResults {
  panjangArea: number; // mm
  lebarArea: number;   // mm
  jarakFuring: number; // mm
  tebalFuring: number; // mm
  jarakHanger: number; // mm
  beratPlafon: number; // kg
  
  lendutanMaksimum: number; // fieldname27 (mm)
  izin: number;             // fieldname56 (mm)
  statusIzin: '🟢 AMAN' | '🔴 BAHAYA'; // fieldname29
  
  qd: number; // kg/m or kg/m2 or N/mm
  bebanQ: number;
  
  jumlahBracketL: number;   // fieldname30 (pcs)
  jumlahTieRod: number;     // fieldname31 (pcs)
  panjangFuringCm: number;  // fieldname32 (cm)
  jumlahBatangFuring: number; // fieldname33 (batang)
  totalPanjangFuringCm: number; // fieldname34 (cm)
  panjangHangerCm: number;  // fieldname35 (cm)
  jumlahBatangHanger: number; // fieldname36 (batang)
  totalPanjangHangerCm: number; // fieldname37 (cm)
  totalPanjangHangerM: number;  // fieldname38 (m)
  totalPanjangFuringM: number;  // fieldname39 (m)
}

export const DEFAULT_FURING_INPUTS: FuringInputs = {
  tipeFuring: '33x15',
  panjangArea: 4000,
  lebarArea: 4000,
  jarakFuring: 600,
  tebalFuring: 0.35,
  jarakHanger: 1200,
  beratPlafon: 10
};

export const DEFAULT_FURING_PRICES: FuringPrices = {
  hargaFuringChannel: 38000,
  hargaWallAngle: 15000,
  hargaSekrupFuring: 250
};

export interface AtapInputs {
  jenisAtap: string;
  panjangAtap: number; // in meters (slope length)
  lebarAtap: number;   // in meters (ridge width)
  modelAtap: 'Pelana' | 'Skillion'; // Pelana = 2 sides, Skillion = 1 side
}

export interface AtapPrices {
  hargaPerMeter: number;
  hargaFixingStrap: number;
  hargaSekrupAtap: number;
}

export interface AtapResults {
  panjangAtap: number;
  lebarAtap: number;
  modelAtap: 'Pelana' | 'Skillion';
  lebarEfektif: number;
  lembarDesimal: number;
  totalLembarDesimal: number;
  jumlahLembarSatuSisi: number;
  totalLembarOrder: number;
  meterLariDesimal: number;
  totalMeterOrder: number;
  fixingStrap: number;
  jumlahSekrup: number;
  
  // Costing
  biayaAtap: number;
  biayaFixingStrap: number;
  biayaSekrup: number;
  totalSemua: number;
}

export const DEFAULT_ATAP_INPUTS: AtapInputs = {
  jenisAtap: 'KR5',
  panjangAtap: 6.0,
  lebarAtap: 10.0,
  modelAtap: 'Pelana'
};

export const DEFAULT_ATAP_PRICES: AtapPrices = {
  hargaPerMeter: 85000,
  hargaFixingStrap: 12000,
  hargaSekrupAtap: 450
};

