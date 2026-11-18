import json

path = 'backend/laravel/storage/api-docs/api-docs.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

# Tag normalizer map
TAG_MAP = {
    'Auth': 'Authentication',
    'Dashboard': 'Dashboard',
    'ContentPost': 'Articles & Posts',
    'ContentRequest': 'Articles & Posts',
    'Articles & Posts': 'Articles & Posts',
    'AdminProduct': 'Products (Katalog Produk)',
    'Verification': 'Products (Katalog Produk)',
    'Products (Katalog Produk)': 'Products (Katalog Produk)',
    'AdminBranch': 'Branches (Cabang)',
    'Branches (Cabang)': 'Branches (Cabang)',
    'BudgetMarketing': 'Budget Marketing',
    'Budget Marketing': 'Budget Marketing',
    'Event': 'Events',
    'EventDashboard': 'Events',
    'EventDirectorDecision': 'Events',
    'EventMarketingLink': 'Events',
    'EventReport': 'Events',
    'EventSalesUpdate': 'Events',
    'EventVerification': 'Events',
    'PublicEventSurvey': 'Events',
    'Events': 'Events',
    'AdminCareer': 'Careers (Karir)',
    'Careers (Karir)': 'Careers (Karir)',
    'AdminUser': 'Users Management',
    'Users Management': 'Users Management',
    'AdminEstimation': 'Estimations (Estimasi)',
    'Estimations (Estimasi)': 'Estimations (Estimasi)',
    'SocmedAccountAnalytics': 'Social Media',
    'SocmedEndorsement': 'Social Media',
    'SocmedOverview': 'Social Media',
    'SocmedSupport': 'Social Media',
    'Social Media': 'Social Media',
    'MicanChat': 'Mican Chat AI',
    'Subscriber': 'Subscribers (Newsletter)',
    'SubscriberCampaign': 'Subscribers (Newsletter)',
    'Subscribers (Newsletter)': 'Subscribers (Newsletter)',
    'Media': 'Media & Uploads',
    'Media & Uploads': 'Media & Uploads',
    'MemberAuth': 'Member Portal',
    'MemberCareer': 'Member Portal',
    'MemberCareerProfile': 'Member Portal',
    'MemberEstimation': 'Member Portal',
    'Member Portal': 'Member Portal',
    'Public API (Website Kencana)': 'Public API (Website Kencana)',
    'SEO Management': 'SEO Management',
    'Swagger': 'Other APIs',
    'Other APIs': 'Other APIs'
}

def resolve_tag_from_path(p):
    if p.startswith('/v1/auth'):
        return 'Authentication'
    if p.startswith('/v1/dashboard'):
        return 'Dashboard'
    if p.startswith('/v1/admin/branches'):
        return 'Branches (Cabang)'
    if p.startswith('/v1/admin/budget'):
        return 'Budget Marketing'
    if p.startswith('/v1/admin/careers'):
        return 'Careers (Karir)'
    if p.startswith('/v1/admin/estimations'):
        return 'Estimations (Estimasi)'
    if p.startswith('/v1/admin/events'):
        return 'Events'
    if p.startswith('/v1/admin/products') or p.startswith('/v1/admin/product-categories'):
        return 'Products (Katalog Produk)'
    if p.startswith('/v1/admin/socmed'):
        return 'Social Media'
    if p.startswith('/v1/admin/mican') or 'mican' in p:
        return 'Mican Chat AI'
    if p.startswith('/v1/admin/subscribers'):
        return 'Subscribers (Newsletter)'
    if p.startswith('/v1/admin/users'):
        return 'Users Management'
    if p.startswith('/v1/articles') or p.startswith('/v1/posts'):
        return 'Articles & Posts'
    if p.startswith('/v1/member'):
        return 'Member Portal'
    if p.startswith('/v1/public'):
        return 'Public API (Website Kencana)'
    if p.startswith('/v1/seo'):
        return 'SEO Management'
    if p.startswith('/v1/media'):
        return 'Media & Uploads'
    return 'Other APIs'

tag_counts = {}

for endpoint, methods in data.get('paths', {}).items():
    for method, op in methods.items():
        if isinstance(op, dict):
            raw_tags = op.get('tags', [])
            mapped_tag = None
            if raw_tags:
                mapped_tag = TAG_MAP.get(raw_tags[0])
            if not mapped_tag:
                mapped_tag = resolve_tag_from_path(endpoint)
            
            # Special case: auth endpoints must be Authentication
            if endpoint.startswith('/v1/auth'):
                mapped_tag = 'Authentication'

            op['tags'] = [mapped_tag]
            tag_counts[mapped_tag] = tag_counts.get(mapped_tag, 0) + 1

# List of global tags with descriptions
TAG_DESCRIPTIONS = {
    'Authentication': 'Autentikasi admin & staff (login, logout, profil /me, reset password)',
    'Dashboard': 'Statistik utama & analitik CMS admin',
    'Articles & Posts': 'Manajemen artikel, berita, dan blog Kencana',
    'Products (Katalog Produk)': 'Katalog profil baja ringan, genteng metal, dan produk Kencana',
    'Branches (Cabang)': 'Manajemen lokasi kantor cabang dan distributor resmi nasional',
    'Budget Marketing': 'Pengelolaan rencana anggaran belanja pemasaran, invoice & payment',
    'Events': 'Pameran, survei kepuasan, laporan sales, dan keputusan direksi',
    'Careers (Karir)': 'Lowongan kerja, spesifikasi jabatan, dan pelamar karir',
    'Users Management': 'Manajemen pengguna staf admin, peran (role), dan hak akses',
    'Estimations (Estimasi)': 'Kalkulator kebutuhan material dan RAB baja ringan',
    'Social Media': 'Endorsement influencer, performa konten sosmed, dan analitik akun',
    'Mican Chat AI': 'Sesi percakapan dan sinkronisasi bot asisten AI Mican',
    'Subscribers (Newsletter)': 'Pengelolaan pelanggan email dan pengiriman campaign',
    'SEO Management': 'Konfigurasi metadata Yoast SEO dan analisis artikel',
    'Media & Uploads': 'Upload dan penyimpanan gambar/dokumen',
    'Member Portal': 'Autentikasi & fitur member website publik',
    'Public API (Website Kencana)': 'Endpoint data publik untuk frontend kencanaindonesia.co.id',
    'Other APIs': 'Endpoint utilitas sistem internal'
}

data['tags'] = [
    {'name': name, 'description': desc}
    for name, desc in TAG_DESCRIPTIONS.items()
    if name in tag_counts
]

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("Tag mapping complete! Counts per tag:")
for t, c in sorted(tag_counts.items(), key=lambda x: -x[1]):
    print(f"  {t}: {c} endpoints")
