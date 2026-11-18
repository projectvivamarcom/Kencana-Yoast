import urllib.request
import urllib.error

url = 'https://kencanaindonesia.co.id/api/v1/auth/login'
data = b'{"email":"telemarketingkencana@gmail.com","password":"Telemarketing2026!"}'
headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
}

req = urllib.request.Request(url, data=data, headers=headers)
try:
    with urllib.request.urlopen(req) as resp:
        print("STATUS:", resp.status)
        print("BODY:", resp.read().decode())
except urllib.error.HTTPError as e:
    print("HTTP ERROR:", e.code)
    print("HEADERS:", e.headers)
    body = e.read().decode(errors='replace')
    print("BODY:", body)
except Exception as e:
    print("ERROR:", e)
