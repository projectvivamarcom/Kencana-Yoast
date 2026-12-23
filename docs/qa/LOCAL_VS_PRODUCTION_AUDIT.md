# Local vs Production Environment Audit

| Aspek | Local Environment | Production Environment | Catatan / Risiko |
|---|---|---|---|
| **URL Website** | `http://localhost:3000` | `https://kencanaindonesia.co.id` | Production menggunakan HTTPS + Cloudflare |
| **URL Admin** | `http://localhost:5173` | `https://kencanaindonesia.co.id/admin` | Production berada di subpath `/admin` |
| **Backend API** | `http://localhost:8000` | `https://kencanaindonesia.co.id/api/v1` | Ditemukan request 404 ke `/api-laravel/api/v1/...` di production |
| **Runtime** | PHP `8.4.24`, Node.js `v24.20.0` | Tidak diaudit langsung (tanpa SSH) | - |
| **Database** | `sqlite` (`DB_CONNECTION=sqlite`) | MySQL/PostgreSQL (inferred) | Perbedaan SQLite vs MySQL berisiko pada strict mode & tipe kolom |
| **Commit Terbaru** | `06cd0fb8 Fix CRM region PIC assignment` | Belum ter-deploy (masih 500 pada `addPic`) | Perlu deploy `06cd0fb8` ke production |
