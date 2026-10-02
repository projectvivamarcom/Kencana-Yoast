import urllib.request
import re

url = 'https://kencanaindonesia.co.id/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req, timeout=15).read().decode('utf-8')

def print_section(keyword, length=6000):
    pos = html.find(keyword)
    if pos != -1:
        chunk = html[pos:pos+length]
        print(f"=== SECTION: {keyword} ===")
        # extract images
        imgs = re.findall(r'<img\s+[^>]*>', chunk, re.IGNORECASE)
        for img in imgs:
            src = re.search(r'data-src=["\']([^"\']+)["\']', img) or re.search(r'src=["\']([^"\']+)["\']', img)
            alt = re.search(r'alt=["\']([^"\']*)["\']', img)
            if src and not src.group(1).startswith('data:'):
                print(f"  Img: {src.group(1)} (alt: {alt.group(1) if alt else ''})")
        # print text sample
        clean = re.sub(r'<[^>]+>', ' ', chunk[:1000])
        print("  Text preview:", ' '.join(clean.split())[:300])

print_section("Produk unggulan kami", 15000)
print_section("Penghargaan Produk", 6000)
print_section("FAQs", 10000)
