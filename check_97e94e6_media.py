with open('post-90104.css', 'r', encoding='utf-8', errors='ignore') as f:
    css = f.read()

import re

for m in re.finditer(r'([^{}]+97e94e6[^{}]*)\{([^}]+)\}', css):
    sel = m.group(1).strip()
    body = m.group(2).strip()
    start = m.start()
    mq = css.rfind('@media', 0, start)
    close_brace = css.rfind('}', 0, start)
    media = ""
    if mq != -1 and mq > close_brace:
        media = css[mq:css.find('{', mq)].strip()
    print("MEDIA:", media or "ALL")
    print("SEL:", sel)
    print("BODY:", body)
    print("-" * 50)
