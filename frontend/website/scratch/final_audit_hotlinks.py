import os
import re

ROOT = os.path.abspath(".")
EXCLUDE_DIRS = {"node_modules", ".output", ".nuxt", "scratch", ".git"}

pattern = re.compile(r'https?://[^\s"\'<>]*kencanaindonesia\.co\.id[^\s"\'<>]*\.(png|jpg|jpeg|webp|gif|svg)', re.IGNORECASE)

violations = []

for root, dirs, files in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
    for file in files:
        if file.endswith(('.vue', '.ts', '.js', '.json', '.html')):
            file_path = os.path.join(root, file)
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    for line_no, line in enumerate(f, 1):
                        match = pattern.search(line)
                        if match:
                            violations.append({
                                'file': os.path.relpath(file_path, ROOT),
                                'line': line_no,
                                'url': match.group(0)
                            })
            except Exception as e:
                pass

print(f"Total violations found: {len(violations)}")
for v in violations[:20]:
    print(f"  {v['file']}:{v['line']} -> {v['url']}")
