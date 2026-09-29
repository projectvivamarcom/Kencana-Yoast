import urllib.request
import urllib.parse
import sys

BASE_URL = "http://localhost:3000"

routes = [
    "/katalog",
    "/detail-produk-roofing-wailing-atap-airclad",
    "/detail-produk-roofingwailing-atap-econine",
    "/detail-produk-roofing-wailing-genteng-genteng-klasik",
    "/detail-produk-pendukung-talang",
    "/detail-produk-dekoratif-pintu-ruangan",
    "/produk-sub-page-dekoratif-pintu-km",
    "/detail-produk-roofingwailing-atap-ecotrim-1060",
    "/detail-produk-roofing-wailing-atap-trimlock",
    "/detail-produk-struktural-decking-kf-620",
    "/detail-produk-struktural-rangka-atap-reng",
]

def test_routes():
    print("=== TESTING LIVE SSR ROUTES ===")
    all_passed = True
    
    # Test PDF download route
    pdf_route = "/docs/" + urllib.parse.quote("KATALOG KENCANA 2026_compressed.pdf")
    try:
        req = urllib.request.Request(f"{BASE_URL}{pdf_route}", method="HEAD")
        with urllib.request.urlopen(req, timeout=10) as res:
            size_mb = int(res.headers.get("Content-Length", 0)) / (1024 * 1024)
            print(f"[OK] PDF Asset: {res.status} (Size: {size_mb:.2f} MB)")
            if size_mb < 70:
                print(f"[WARN] PDF size seems smaller than expected: {size_mb} MB")
                all_passed = False
    except Exception as e:
        print(f"[FAIL] PDF Asset: {e}")
        all_passed = False

    for r in routes:
        try:
            req = urllib.request.Request(f"{BASE_URL}{r}", headers={"User-Agent": "RouteTester/1.0"})
            with urllib.request.urlopen(req, timeout=15) as res:
                content = res.read().decode("utf-8", errors="replace")
                print(f"[OK] {r} -> HTTP {res.status} ({len(content)} bytes)")
                if r == "/katalog":
                    if "KATALOG KENCANA 2026_compressed.pdf" in content:
                        print("   + Verified 2026 Catalog PDF link present in flipbook")
                    else:
                        print("   - [WARN] 2026 Catalog PDF link missing from /katalog")
                        all_passed = False
                    if "KatalogKencana.pdf" in content:
                        print("   - [FAIL] Legacy KatalogKencana.pdf found in /katalog!")
                        all_passed = False
                    else:
                        print("   + Verified 0 legacy references in /katalog")
        except Exception as e:
            print(f"[FAIL] {r} -> {e}")
            all_passed = False

    if all_passed:
        print("\n>>> ALL TESTED ROUTES WORKING PERFECTLY! <<<")
    else:
        print("\n>>> SOME TESTS FAILED <<<")

if __name__ == "__main__":
    test_routes()
