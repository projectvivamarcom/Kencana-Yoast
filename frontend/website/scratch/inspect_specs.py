import glob
import re

all_vue = glob.glob('frontend/website/**/*.vue', recursive=True)
model_viewer_files = []
for p in all_vue:
    if '.nuxt' in p:
        continue
    with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
        c = fp.read()
        if '<model-viewer' in c:
            model_viewer_files.append(p)

print("Files containing <model-viewer:")
for f in sorted(model_viewer_files):
    print(" -", f)
