import json
import glob
import os

brain_dir = r'C:\Users\KENCANA\.gemini\antigravity\brain'
files = glob.glob(os.path.join(brain_dir, '*', '.system_generated', 'logs', 'transcript.jsonl'))

for p in sorted(files, key=os.path.getmtime, reverse=True):
    cid = p.split(os.sep)[-4]
    mtime = os.path.getmtime(p)
    with open(p, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    if 'gambar teknis' in content.lower():
        print(f"=== {cid} ===")
        for line in content.splitlines():
            try:
                obj = json.loads(line)
                if obj.get('type') == 'USER_INPUT' and 'gambar teknis' in obj.get('content', '').lower():
                    print("  USER:", obj.get('content')[:200])
            except:
                pass
