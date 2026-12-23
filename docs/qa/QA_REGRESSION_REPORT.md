# QA Regression Report

## 1. Perbaikan yang Sudah Diimplementasikan di Local
- **BUG-001 (`CrmRegionController::addPic`)**:
  - Commit: `06cd0fb8`
  - Perubahan: Menghapus kolom `user_name`, `assigned_by`, `assigned_at` dari `DB::table('crm_region_pics')->updateOrInsert(...)` dan menambahkan guard `401` jika `$userId` kosong.
  - Verifikasi Sintaks: `php -l backend\laravel\app\Http\Controllers\CrmRegionController.php` → `No syntax errors detected`.

## 2. Pending Deployment & Retest
- Deploy commit `06cd0fb8` ke production, lalu lakukan retest klik `+ Ambil` pada **Telemarketing → Lembar Region** di `https://kencanaindonesia.co.id/admin/telemarketing/penawaran-leads`.
- Perbaiki **BUG-002** (`404` pada `/api-laravel/api/v1/public/products`) dan **BUG-003** (Hydration mismatch), lalu lakukan regression test ulang.
