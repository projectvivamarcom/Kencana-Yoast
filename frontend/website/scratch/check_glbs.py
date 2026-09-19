import re

files = [
    ('Hollow', r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15564\content.md'),
    ('Wall Angle', r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15565\content.md'),
    ('Shadow Line', r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15566\content.md'),
    ('Furing', r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15567\content.md')
]

for name, path in files:
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        html = f.read()
    glbs = re.findall(r'https://[^\s"\'<>]+\.glb', html)
    print(f"{name} GLB files:", glbs)
