import re
from html.parser import HTMLParser

class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.result = []
        self.current_tag = None
        self.current_text = []

    def handle_starttag(self, tag, attrs):
        self.current_tag = tag
        if tag in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'td', 'th', 'a', 'span']:
            pass

    def handle_data(self, data):
        cleaned = data.strip()
        if cleaned:
            self.current_text.append((self.current_tag, cleaned))

def parse_file(filename):
    with open(filename, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()

    # Find the main elementor section
    match = re.search(r'<div class="elementor elementor-\d+.*?>(.*?)<footer', content, re.DOTALL)
    if not match:
        match = re.search(r'<main.*?>(.*?)</main>', content, re.DOTALL)
    
    html_to_parse = match.group(1) if match else content

    # Find all text inside elementor-widget-container
    widgets = re.findall(r'<div class="elementor-widget-container">(.*?)</div>', html_to_parse, re.DOTALL)
    print(f"=== {filename} ({len(widgets)} widgets) ===")
    
    for i, w in enumerate(widgets):
        # strip tags
        text = re.sub(r'<[^>]+>', ' ', w)
        text = re.sub(r'\s+', ' ', text).strip()
        img_match = re.findall(r'src=["\']([^"\']+)["\']', w)
        if text or img_match:
            print(f"Widget {i}:")
            if text:
                print(f"  Text: {text}")
            if img_match:
                print(f"  Images: {img_match}")

for name in ['scratch/hub.html', 'scratch/talang.html', 'scratch/baut.html', 'scratch/insulasi.html']:
    parse_file(name)

