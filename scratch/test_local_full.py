import urllib.request
import urllib.error
import json

BASE = 'http://127.0.0.1:8080'

# Step 1: Login
print("=== Test Login ===")
url = f'{BASE}/api/v1/auth/login'
data = b'{"email":"superadmin@example.com","password":"admin123"}'
headers = {'Content-Type': 'application/json', 'Accept': 'application/json'}

req = urllib.request.Request(url, data=data, headers=headers)
try:
    with urllib.request.urlopen(req, timeout=5) as resp:
        body = resp.read().decode()
        print("STATUS:", resp.status)
        parsed = json.loads(body)
        print("BODY:", json.dumps(parsed, indent=2)[:800])
        token = parsed.get('token')
        if token:
            print(f"\n✅ Token berhasil didapat: {token[:50]}...")
            # Step 2: Test /me
            print("\n=== Test /me ===")
            req2 = urllib.request.Request(f'{BASE}/api/v1/auth/me',
                headers={'Accept': 'application/json', 'Authorization': f'Bearer {token}'})
            with urllib.request.urlopen(req2, timeout=5) as r2:
                print("STATUS:", r2.status, "✅")
                print("BODY:", r2.read().decode()[:300])
            # Step 3: Test Swagger UI (di local: bebas tanpa auth)
            print("\n=== Test Swagger UI (tanpa token, karena APP_ENV=local) ===")
            req3 = urllib.request.Request(f'{BASE}/api/documentation',
                headers={'Accept': 'text/html'})
            with urllib.request.urlopen(req3, timeout=5) as r3:
                body3 = r3.read().decode()
                print("STATUS:", r3.status, "✅ Swagger UI bisa diakses, panjang HTML:", len(body3), "chars")
except urllib.error.HTTPError as e:
    print("HTTP ERROR:", e.code)
    print("BODY:", e.read().decode(errors='replace')[:800])
except Exception as e:
    print("ERROR:", type(e).__name__, e)
