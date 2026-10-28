/**
 * Types for Kalkulator Baja Ringan Kencana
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
  hargaKanalC: number; // Default: Rp 103,750 per batang
  hargaReng: number;   // Default: Rp 50,000 per batang
  hargaSekrup: number; // Default: Rp 300 per screw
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

export const DEFAULT_ROOF_INPUTS: RoofInputs = {
  roofType: 'Pelana',
  lebarAtap: 8,
  panjangAtap: 12,
  sudutKemiringan: 30,
  overstek: 1.0
};

export const DEFAULT_ROOF_PRICES: MaterialCostConfig = {
  hargaKanalC: 103750,
  hargaReng: 50000,
  hargaSekrup: 300
};

// PARA-PARA TYPES
export interface ParaParaInputs {
  tipeParaPara: '30x54' | '30x79';
  panjangArea: number; // mm
  lebarArea: number;   // mm
  jarakSpasi: number;  // mm (0, 1, 2, 3)
  jarakHanger: number; // mm (1200 or 1500)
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

// FURING TYPES
export interface FuringInputs {
  tipeFuring: '33x15' | '35x15';
  panjangArea: number; // mm
  lebarArea: number;   // mm
  jarakFuring: number; // mm (600 or 1200)
  tebalFuring: number; // mm (e.g. 0.35, 0.40, 0.45, 0.50, 0.55)
  jarakHanger: number; // mm (600 or 1200)
  beratPlafon: number; // kg
}

export interface FuringResults {
  panjangArea: number;
  lebarArea: number;
  jarakFuring: number;
  tebalFuring: number;
  jarakHanger: number;
  beratPlafon: number;
  lendutanMaksimum: number;
  izin: number;
  statusIzin: '🟢 AMAN' | '🔴 BAHAYA';
  qd: number;
  bebanQ: number;
  jumlahBracketL: number;
  jumlahTieRod: number;
  panjangFuringCm: number;
  jumlahBatangFuring: number;
  totalPanjangFuringCm: number;
  panjangHangerCm: number;
  jumlahBatangHanger: number;
  totalPanjangHangerCm: number;
  totalPanjangHangerM: number;
  totalPanjangFuringM: number;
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

// ATAP TYPES
export interface AtapInputs {
  jenisAtap: string;
  panjangAtap: number;     // in meters (slope length)
  lebarAtap: number;       // in meters (ridge width)
  modelAtap: 'Pelana' | 'Skillion';
  jumlahGording?: number;  // jumlah gording per sisi -- wajib untuk ECOCLIP 1000 / 690 / ECOSNAP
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
}

export const DEFAULT_ATAP_INPUTS: AtapInputs = {
  jenisAtap: 'KR5',
  panjangAtap: 6.0,
  lebarAtap: 10.0,
  modelAtap: 'Pelana',
  jumlahGording: undefined
};