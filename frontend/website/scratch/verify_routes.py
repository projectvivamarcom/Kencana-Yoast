import urllib.request

routes = [
    '/',
    '/perusahaan',
    '/proyek',
    '/articles',
    '/produk',
    '/produk-struktural-2',
    '/produk-struktural-rangkaatap',
    '/produk-sub-struktural-rangka-plafon',
    '/produk-sub-struktural-rangka-partisi',
    '/produk-sub-struktural-struktural-decking',
    '/produk-sub-struktural-rangka-baja-berat',
    '/produk-roofing-wailling-2',
    '/produk-roofing-wailling-atap',
    '/sub-produk-roofing-wailling-genteng',
    '/sub-produk-roofing-wailling-aksesoris',
    '/produk-dekoratif',
    '/produk-sub-page-dekoratif-ceilling',
    '/produk-sub-page-dekoratif-louvre',
    '/produk-sub-dekoratif-pintu-classic',
    '/detail-produk-dekoratif-para-para',
    '/produk-sub-page-dekoratif-pintu-km',
    '/distributor-kencana'
]

print("Verifying all key routes...")
all_ok = True
for r in routes:
    url = f"http://localhost:3000{r}"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'TestClient'})
        with urllib.request.urlopen(req, timeout=10) as resp:
            status = resp.status
            if status == 200:
                print(f"[OK 200] {r}")
            else:
                print(f"[WARN {status}] {r}")
                all_ok = False
    except Exception as e:
        print(f"[FAIL] {r} -> {e}")
        all_ok = False

if all_ok:
    print("\nALL 22 ROUTES RETURNED HTTP 200 OK!")
else:
    print("\nSOME ROUTES HAD ISSUES!")
