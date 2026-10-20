import glob
import re
import os

files = glob.glob('frontend/website/composables/use*Product*.ts')
for f in sorted(files):
    with open(f, 'r', encoding='utf-8') as fp:
        c = fp.read()
    m_img = re.search(r'technicalDrawingImage:\s*[\'"]([^\'"]+)[\'"]', c)
    m_title = re.search(r'title:\s*[\'"]([^\'"]+)[\'"]', c)
    title = m_title.group(1) if m_title else '?'
    img = m_img.group(1) if m_img else 'None'
    print(f"{os.path.basename(f):35} | {title:25} | {img}")
