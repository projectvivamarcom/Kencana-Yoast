import urllib.request
import urllib.error

# Test localhost
url = 'http://127.0.0.1:8000/api/v1/auth/login'
data = b'{"email":"telemarketingkencana@gmail.com","password":"Telemarketing2026!"}'
headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
}

req = urllib.request.Request(url, data=data, headers=headers)
try:
    with urllib.request.urlopen(req, timeout=5) as resp:
        print("STATUS:", resp.status)
        print("BODY:", resp.read().decode())
except urllib.error.HTTPError as e:
    print("HTTP ERROR:", e.code)
    body = e.read().decode(errors='replace')
    print("BODY:", body[:800])
except Exception as e:
    print("ERROR:", e)
