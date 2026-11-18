import json
import re

path = 'backend/laravel/storage/api-docs/api-docs.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

# 1. Info & Server
data['info'] = {
    "title": "Kencana API Ecosystem Documentation",
    "description": "Dokumentasi resmi API Kencana Website & Admin Ecosystem (Laravel 11 & Sanctum)",
    "version": "1.0.0",
    "contact": {
        "name": "Kencana Dev Team",
        "email": "admin@kencanaindonesia.co.id"
    }
}

# 2. Components & Security Schemes
if 'components' not in data:
    data['components'] = {}

data['components']['securitySchemes'] = {
    "bearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "Sanctum",
        "description": "Masukkan token akses Sanctum Anda (misal: 64|b78el...)"
    }
}

# 3. Categorize paths and add tags + security
def get_tag_for_path(p):
    if p.startswith('/v1/auth'):
        return "Authentication"
    if p.startswith('/v1/dashboard'):
        return "Dashboard"
    if p.startswith('/v1/admin/branches'):
        return "Branches (Cabang)"
    if p.startswith('/v1/admin/budget'):
        return "Budget Marketing"
    if p.startswith('/v1/admin/careers'):
        return "Careers (Karir)"
    if p.startswith('/v1/admin/estimations'):
        return "Estimations (Estimasi)"
    if p.startswith('/v1/admin/events'):
        return "Events"
    if p.startswith('/v1/admin/products') or p.startswith('/v1/admin/product-categories'):
        return "Products (Katalog Produk)"
    if p.startswith('/v1/admin/socmed') or p.startswith('/v1/admin/mican'):
        return "Social Media & Mican"
    if p.startswith('/v1/admin/subscribers'):
        return "Subscribers (Newsletter)"
    if p.startswith('/v1/admin/users'):
        return "Users Management"
    if p.startswith('/v1/articles') or p.startswith('/v1/posts'):
        return "Articles & Posts"
    if p.startswith('/v1/member'):
        return "Member Portal"
    if p.startswith('/v1/public'):
        return "Public API (Website Kencana)"
    if p.startswith('/v1/seo'):
        return "SEO Management"
    if p.startswith('/v1/media'):
        return "Media & Uploads"
    return "Other APIs"

is_public = lambda p: p.startswith('/v1/public') or p in ['/v1/auth/login', '/v1/auth/forgot-password', '/v1/auth/reset-password', '/v1/member/login', '/v1/member/register', '/v1/member/forgot-password', '/v1/member/reset-password']

tag_counts = {}

for endpoint, methods in data.get('paths', {}).items():
    tag = get_tag_for_path(endpoint)
    tag_counts[tag] = tag_counts.get(tag, 0) + 1
    for method, op in methods.items():
        if isinstance(op, dict):
            # Assign tag if empty or default
            if not op.get('tags') or op.get('tags') == ['default']:
                op['tags'] = [tag]
            # Assign security
            if not is_public(endpoint):
                op['security'] = [{"bearerAuth": []}]

# 4. Set global tags list
tag_order = [
    ("Authentication", "Autentikasi admin, login, logout, profile"),
    ("Dashboard", "Statistik & analitik utama CMS"),
    ("Articles & Posts", "Manajemen artikel, berita, dan blog"),
    ("Products (Katalog Produk)", "Katalog profil baja ringan, genteng, dan produk"),
    ("Branches (Cabang)", "Manajemen jaringan cabang & distributor resmi"),
    ("Budget Marketing", "Pengelolaan rencana anggaran biaya pemasaran & invoice"),
    ("Events", "Manajemen event, pameran, survei & laporan sales"),
    ("Careers (Karir)", "Lowongan kerja, pelamar & manajemen rekrutmen"),
    ("Users Management", "Manajemen akun staff, role & hak akses"),
    ("Estimations (Estimasi)", "Kalkulator estimasi kebutuhan & RAB baja ringan"),
    ("Social Media & Mican", "Endorsement, analitik akun, & chat AI Mican"),
    ("Subscribers (Newsletter)", "Langganan newsletter & email campaign"),
    ("SEO Management", "Konfigurasi Yoast SEO & analitik kata kunci"),
    ("Media & Uploads", "Upload gambar, dokumen, dan file media"),
    ("Member Portal", "Autentikasi & dashboard area pengguna terdaftar"),
    ("Public API (Website Kencana)", "API publik untuk frontend kencanaindonesia.co.id"),
    ("Other APIs", "Endpoint pendukung lainnya")
]

data['tags'] = [{"name": name, "description": desc} for name, desc in tag_order if name in tag_counts]

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("SUCCESS: Enhanced api-docs.json with:")
for t, c in sorted(tag_counts.items(), key=lambda x: -x[1]):
    print(f"  - {t}: {c} endpoints")
