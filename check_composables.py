import glob, re

for f in glob.glob('frontend/website/composables/use*.ts'):
    with open(f, 'r', encoding='utf-8') as fp:
        c = fp.read()
    m = re.findall(r'technicalBannerBg:\s*[\'"]([^\'"]+)[\'"]', c)
    if m:
        print(f, '->', m)
