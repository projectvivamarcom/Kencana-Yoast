import glob
import re

pages = glob.glob('frontend/website/pages/**/*.vue', recursive=True)
updated_files = []

pattern_main_old = 'max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16'
pattern_main_new = 'max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 sm:space-y-12'

pattern_card_old = 'w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all'
pattern_card_new = 'w-full rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-7 lg:p-9 shadow-xs transition-all'

for p in pages:
    with open(p, 'rb') as f:
        raw = f.read().replace(b'\r\n', b'\n')
    text = raw.decode('utf-8')
    changed = False

    if pattern_main_old in text:
        text = text.replace(pattern_main_old, pattern_main_new)
        changed = True

    if pattern_card_old in text:
        text = text.replace(pattern_card_old, pattern_card_new)
        changed = True

    if changed:
        with open(p, 'wb') as f:
            f.write(text.encode('utf-8'))
        updated_files.append(p)

print(f"Successfully updated {len(updated_files)} product pages.")
for u in updated_files[:10]:
    print(" -", u)

