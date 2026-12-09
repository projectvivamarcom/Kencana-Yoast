# Keputusan Arsitektur & Catatan Implementasi (DECISIONS.md)

Dokumen ini mencatat keputusan teknis, asumsi, dan penyesuaian terhadap BRD (`docs/BRD_Website_Admin.md`) serta prompt.

## 1. Struktur Direktori & Port
- **Lokasi Aplikasi**: Aplikasi CRM ditempatkan di folder `crm-admin/` agar tidak bentrok dengan proyek eksisting (`frontend/`, `backend/`, `services/`) di root `c:\Kencana-Yoast`.
- **Port PostgreSQL & Aplikasi**: `docker-compose.yml` di root sudah menggunakan port `5432` (Postgres) dan `3000` (Website). Oleh karena itu, `crm-admin/docker-compose.yml` menggunakan port `5433` untuk PostgreSQL CRM (`crm_postgres`) dan Next.js dijalankan pada port `3001` secara default.

## 2. Master Data `Sosmed` (TODO)
- Sesuai instruksi: Source `Sosmed` dibuat di master data, namun pemetaan `ProspectType -> Sosmed` dibiarkan kosong terlebih dahulu (**TODO**: lengkapi pemetaan ProspectType untuk Sosmed setelah dikonfirmasi oleh tim Digital Marketing).

## 3. Autentikasi & Google Login
- Autentikasi utama menggunakan email + kata sandi (`bcryptjs`) dengan sesi cookie HTTP-only yang ditandatangani HMAC-SHA256.
- Opsi Google Login disiapkan melalui konfigurasi OAuth (env `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan tombol/endpoint siap pakai).

## 4. Aturan Bisnis & Settings
- Semua parameter bisnis disimpan di tabel `settings` dan dapat diubah oleh `SUPER_ADMIN` melalui UI:
  - `follow_up_interval_months = 3`
  - `max_orders_before_stop = 3`
  - `daily_call_target = 100`
  - `monthly_call_target = 2500`
  - `monthly_sales_target = 150000000`
  - `kpi_weight_sales = 50`
  - `kpi_weight_call = 50`
  - `incentive_min_ar = 85`
  - `incentive_zero_below = 70`
  - `incentive_index = 0.10`
  - `follow_up_after_order = true`
  - `max_reasonable_omset = 5000000000` (nilai `>= 1000000000000` ditolak sebagai indikasi salah input No. SP)
