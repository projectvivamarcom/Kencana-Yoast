# Production Bug Report

## BUG-001 (Critical): `POST /api/v1/admin/crm/regions/{regionId}/pics` returns 500 Internal Server Error
- **Module**: Telemarketing → Lembar Region
- **Symptom**: Klik `+ Ambil` pada region menampilkan error `"Gagal mengambil region"` dan response `500 Internal Server Error` (`{"message": "Server Error"}`).
- **Root Cause**: Di `backend/laravel/app/Http/Controllers/CrmRegionController.php` (`addPic()`), query `updateOrInsert` ke `crm_region_pics` menyertakan kolom `user_name`, `assigned_by`, dan `assigned_at` yang tidak ada pada skema tabel `crm_region_pics` (`2026_12_16_100000_create_crm_region_tables.php`).
- **Fix Status**: Sudah diperbaiki di local (commit `06cd0fb8`). Menunggu deployment ke production.

## BUG-002 (High): `GET /api-laravel/api/v1/public/products?per_page=200` returns 404 Not Found
- **Module**: Telemarketing (`/admin/telemarketing/penawaran-leads`)
- **Symptom**: Saat membuka halaman Telemarketing di production, terdapat 1 request gagal `404 Not Found` ke `https://kencanaindonesia.co.id/api-laravel/api/v1/public/products?per_page=200`.
- **Root Cause**: URL request menggabungkan prefix `/api-laravel` dengan `/api/v1/public/products`.
- **Recommended Fix**: Periksa konfigurasi API client/env pada modul Telemarketing agar memanggil `/api/v1/public/products` tanpa prefix ganda `/api-laravel`.

## BUG-003 (Medium): Vue Hydration Mismatch on Production Website Publik
- **Module**: Website Publik (`https://kencanaindonesia.co.id/*`)
- **Symptom**: Setiap halaman publik di production mencatat console error `Hydration completed but contains mismatches.`, sedangkan di local (`http://localhost:3000/`) tercatat 0 console error.
- **Recommended Fix**: Audit komponen yang merender state berbeda antara SSR dan CSR (misal tanggal, `window`/localStorage, atau data dinamis) dan bungkus dengan `<ClientOnly>` bila perlu.
