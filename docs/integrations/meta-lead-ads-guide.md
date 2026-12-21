# Panduan Integrasi Meta Lead Ads — Kencana CRM & Telemarketing

## 1. Ringkasan Arsitektur
- **Jalur Utama:** Meta Instant Forms → `POST /webhooks/meta-leads` → `FetchMetaLeadJob` (Queue) → Meta Graph API → `LeadIngestionService` → `crm_leads` (`source = Digital Marketing`) → Dashboard Telemarketing & CRM.
- **Jalur Fallback:** Meta Instant Forms → Google Sheets Existing → Google Apps Script (`docs/integrations/google-apps-script-meta-leads.js`) → `POST /api/leads/import-sheet` → `LeadIngestionService` → `crm_leads`.

## 2. Panduan Konfigurasi Meta Developer
1. Buka **Meta for Developers** → pilih App **Kencana Admin** (`1139240732149247`).
2. Tambahkan produk **Webhooks** (object: **Page**).
3. Isi **Callback URL**: `https://kencanaindonesia.co.id/webhooks/meta-leads`.
4. Isi **Verify Token** sesuai `META_WEBHOOK_VERIFY_TOKEN` di `.env`.
5. Klik **Verify and Save**, lalu **Subscribe** ke field `leadgen`.
6. Pastikan Page **Kencana** (`101008674974838`) terhubung dan App telah di-subscribe ke Page tersebut.
7. Siapkan **Page Access Token** dengan prinsip *least privilege*:
   - `leads_retrieval`
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_manage_ads`
8. **Catatan Development Mode:** Selama App masih dalam mode Development, webhook hanya menerima lead dari akun/tester yang terdaftar di App Roles atau Meta Lead Ads Testing Tool. Untuk menerima lead pengguna *production*, lakukan App Review (`leads_retrieval`) dan ubah App ke **Live Mode**.

## 3. Perintah Deployment, Migration, & Queue Worker
```bash
cd backend/laravel
php artisan migrate
php artisan config:clear
php artisan queue:work --tries=5 --backoff=10,30,60,180,300
php artisan test --filter=MetaLeadIntegrationTest
```
