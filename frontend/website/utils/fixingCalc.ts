/**
 * Perhitungan jumlah Fixing Strap / Fixing Snap - KENCANA
 * Disamakan 100% dengan Excel "Tabel perhitungan Fixing Strap & Fixing Snap.xlsx" (sel E24).
 *
 * Excel:  E24 = Jumlah Gording x Jumlah Lembar (total semua sisi, TANPA pembulatan)
 * Hasil akhir dibulatkan ke atas (ceil) karena fixing dihitung per pcs.
 *
 * Hanya berlaku untuk: ECOCLIP 1000, ECOCLIP 690, ECOSNAP.
 * Profil lain -> return null (pakai logika lama website).
 */

// Lebar efektif (m) & tambahan sesuai rumus Excel E23
const PROFIL: Record<string, { lebarEfektif: number; tambahan: number }> = {
  'ECOCLIP 1000': { lebarEfektif: 1,     tambahan: 0   },
  'ECOCLIP 690':  { lebarEfektif: 0.69,  tambahan: 0.5 },
  'ECOSNAP':      { lebarEfektif: 0.445, tambahan: 0   },
};

export function normalisasiProfil(nama?: string): string {
  return String(nama || '').trim().replace(/\s+/g, ' ').toUpperCase();
}

export function profilDidukung(nama?: string): boolean {
  return normalisasiProfil(nama) in PROFIL;
}

/** Jumlah lembar versi Excel (belum dibulatkan) - hanya untuk dasar hitung fixing */
export function lembarMentah(profil: string, lebarBentangan: number, jumlahSisi: number): number | null {
  const p = PROFIL[normalisasiProfil(profil)];
  if (!p) return null;
  return (lebarBentangan / p.lebarEfektif + p.tambahan) * jumlahSisi;
}

/**
 * @param {string} profil          'ECOCLIP 1000' | 'ECOCLIP 690' | 'ECOSNAP'
 * @param {number} lebarBentangan  "Lebar Bentangan Atap (m)"  (= C19 di Excel)
 * @param {number} jumlahSisi      2 = Atap Pelana, 1 = Atap Miring/Skillion (= F19)
 * @param {number} jumlahGording   jumlah gording PER SISI (input baru) (= E19)
 * @returns {number|null} jumlah fixing (pcs), atau null bila profil tidak didukung
 */
export function hitungFixing(
  profil: string,
  lebarBentangan: number,
  jumlahSisi: number,
  jumlahGording: number
): number | null {
  const lembar = lembarMentah(profil, lebarBentangan, jumlahSisi);
  if (lembar === null) return null;
  // 1e-9 = pelindung error floating point (mis. 4000.0000000001 tidak jadi 4001)
  return Math.ceil(jumlahGording * lembar - 1e-9);
}

/** Validasi input gording: bilangan bulat >= 1 */
export function validasiGording(nilai: any): string | null {
  const n = Number(nilai);
  if (nilai === '' || nilai === null || nilai === undefined) return 'Jumlah gording wajib diisi.';
  if (!Number.isInteger(n) || n < 1) return 'Jumlah gording harus bilangan bulat minimal 1.';
  return null;
}

