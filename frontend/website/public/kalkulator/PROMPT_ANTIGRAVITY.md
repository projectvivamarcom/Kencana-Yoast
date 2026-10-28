# TUGAS: Perbaiki jumlah Fixing Strap/Snap + tambah input "Jumlah Gording" (Kalkulator KENCANA)

Halaman: https://kencanaindonesia.co.id/kalkulator-kencana -> kategori "Penutup Atap".
Tujuan: hasil "Fixing Strap KENCANA" (Ecosnap: "Fixing Snap") harus PERSIS sama dengan Excel
"Tabel perhitungan Fixing Strap & Fixing Snap.xlsx" (sel E24).

## BATASAN KERAS
1. HANYA ubah jumlah Fixing Strap/Snap untuk profil ECOCLIP 1000, ECOCLIP 690, ECOSNAP.
2. JANGAN ubah: jumlah lembar atap, total meter lari, jumlah sekrup, kategori lain
   (Rangka Atap, Para-Para, Furing), profil lain (Spandek, Trimdeck, Gelombang, dst), desain, diagram.
3. Profil selain 3 di atas: perilaku & angka harus sama persis seperti sebelumnya.
4. Jangan menulis ulang rumus. Pakai modul di bawah apa adanya (sudah diuji terhadap 30 skenario Excel).

## LANGKAH
1. Cari di codebase komputasi yang menghasilkan angka Fixing Strap (contoh sekarang: 20 lembar -> 200 Pcs,
   kemungkinan angka tetap, mis. lembar x 10). Ganti HANYA bagian itu untuk 3 profil di atas.
2. Buat file `fixingCalc.js` (isi di bawah) di folder util/composable proyek, lalu import.
3. Tambah input baru "Jumlah Gording (per sisi)" di form Penutup Atap:
   - Tampil hanya saat profil = ECOCLIP 1000 / ECOCLIP 690 / ECOSNAP (sembunyikan untuk profil lain).
   - Posisi: setelah "Panjang Lereng Atap" & "Lebar Bentangan Atap". Gaya sama dengan input lain
     (label, satuan di kanan: "Batang"). Placeholder: "mis. 20".
   - Validasi pakai `validasiGording()`; wajib terisi sebelum "Hitung Estimasi Kebutuhan" jalan,
     tampilkan pesan error di bawah input. Reset ikut mengosongkan input ini.
   - Simpan nilainya di Riwayat Estimasi dan masukkan ke pesan WhatsApp otomatis
     (mis. baris "Jumlah Gording: 20 per sisi").
4. Pemetaan input website -> parameter fungsi:
   - lebarBentangan = nilai "Lebar Bentangan Atap (m)"
   - jumlahSisi     = 2 jika "Atap Pelana (2 Sisi)", 1 jika "Atap Miring / Skillion (1 Sisi)"
   - jumlahGording  = input baru
   - Panggil: `hitungFixing(namaProfil, lebarBentangan, jumlahSisi, jumlahGording)`.
     Jika hasilnya `null` -> pakai logika lama.
   - Tampilkan hasilnya di baris "Fixing Strap KENCANA" kolom Jumlah ("... Pcs"), format angka
     ribuan sesuai gaya yang ada.
5. Pastikan hasil tidak NaN saat input kosong/tidak valid.

## KODE (`fixingCalc.js`)
```js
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
const PROFIL = {
  'ECOCLIP 1000': { lebarEfektif: 1,     tambahan: 0   },
  'ECOCLIP 690':  { lebarEfektif: 0.69,  tambahan: 0.5 },
  'ECOSNAP':      { lebarEfektif: 0.445, tambahan: 0   },
};

export function normalisasiProfil(nama) {
  return String(nama || '').trim().replace(/\s+/g, ' ').toUpperCase();
}

export function profilDidukung(nama) {
  return normalisasiProfil(nama) in PROFIL;
}

/** Jumlah lembar versi Excel (belum dibulatkan) - hanya untuk dasar hitung fixing */
export function lembarMentah(profil, lebarBentangan, jumlahSisi) {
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
export function hitungFixing(profil, lebarBentangan, jumlahSisi, jumlahGording) {
  const lembar = lembarMentah(profil, lebarBentangan, jumlahSisi);
  if (lembar === null) return null;
  // 1e-9 = pelindung error floating point (mis. 4000.0000000001 tidak jadi 4001)
  return Math.ceil(jumlahGording * lembar - 1e-9);
}

/** Validasi input gording: bilangan bulat >= 1 */
export function validasiGording(nilai) {
  const n = Number(nilai);
  if (nilai === '' || nilai === null || nilai === undefined) return 'Jumlah gording wajib diisi.';
  if (!Number.isInteger(n) || n < 1) return 'Jumlah gording harus bilangan bulat minimal 1.';
  return null;
}
```

## TEST WAJIB (nilai "Excel" dihasilkan dari file Excel asli, dihitung ulang)
| Profil | Lebar Bentangan | Sisi | Gording | Excel (mentah) | Hasil akhir |
|---|---|---|---|---|---|
| ECOCLIP 1000 | 100 | 2 | 20 | 4000 | 4000 |
| ECOCLIP 1000 | 10 | 2 | 20 | 400 | 400 |
| ECOCLIP 1000 | 10 | 1 | 20 | 200 | 200 |
| ECOCLIP 1000 | 55.55 | 2 | 25 | 2777.5 | 2778 |
| ECOCLIP 690 | 100 | 2 | 20 | 5817.10 | 5818 |
| ECOCLIP 690 | 10 | 2 | 20 | 599.71 | 600 |
| ECOCLIP 690 | 10 | 1 | 20 | 299.86 | 300 |
| ECOCLIP 690 | 37.5 | 2 | 17 | 1864.83 | 1865 |
| ECOSNAP | 120 | 2 | 20 | 10786.52 | 10787 |
| ECOSNAP | 10 | 2 | 20 | 898.88 | 899 |
| ECOSNAP | 10 | 1 | 20 | 449.44 | 450 |
| ECOSNAP | 40 | 2 | 13 | 2337.08 | 2338 |

Setelah selesai: jalankan test ini (unit test / script), tampilkan hasilnya, tampilkan diff file yang berubah,
dan konfirmasi profil lain tidak berubah.
