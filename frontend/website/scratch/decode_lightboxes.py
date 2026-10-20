import json
import urllib.parse
import base64

raw_links = {
    'ecoclip': 'href="#elementor-action%3Aaction%3Dlightbox%26settings%3DeyJ1cmwiOiJodHRwczpcL1wva2VuY2FuYWluZG9uZXNpYS5jby5pZFwvd3AtY29udGVudFwvdXBsb2Fkc1wvMjAyNVwvMDRcL0RldGFpbC1Qcm9kdWstRWNvY2xpcC0xLnBuZyIsInR5cGUiOiJpbWFnZSJ9"',
    'econine': 'href="#elementor-action%3Aaction%3Dlightbox%26settings%3DeyJ1cmwiOiJodHRwczpcL1wva2VuY2FuYWluZG9uZXNpYS5jby5pZFwvd3AtY29udGVudFwvdXBsb2Fkc1wvMjAyNVwvMDVcL0dyb3VwLTQ4MDk2NzI5LTEtZTE3NjE1MzU1ODk0NTkucG5nIiwidHlwZSI6ImltYWdlIn0%3D"',
    'ecosnap': 'href="#elementor-action%3Aaction%3Dlightbox%26settings%3DeyJ1cmwiOiJodHRwczpcL1wva2VuY2FuYWluZG9uZXNpYS5jby5pZFwvd3AtY29udGVudFwvdXBsb2Fkc1wvMjAyNVwvMDVcL0RldGFpbC1Qcm9kdWstRWNvc25hcC5wbmciLCJ0eXBlIjoiaW1hZ2UifQ%3D%3D"',
    'ecospan': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/10/spek-2D-ecospan.png',
    'ecotrim': 'href="#elementor-action%3Aaction%3Dlightbox%26settings%3DeyJ1cmwiOiJodHRwczpcL1wva2VuY2FuYWluZG9uZXNpYS5jby5pZFwvd3AtY29udGVudFwvdXBsb2Fkc1wvMjAyNVwvMDRcL0RldGFpbC1Qcm9kdWstRWNvdHJpbS0xMDYwLnBuZyIsInR5cGUiOiJpbWFnZSJ9"',
    'gelombang-bulat': 'href="#elementor-action%3Aaction%3Dlightbox%26settings%3DeyJ1cmwiOiJodHRwczpcL1wva2VuY2FuYWluZG9uZXNpYS5jby5pZFwvd3AtY29udGVudFwvdXBsb2Fkc1wvMjAyNVwvMDVcL3BvcC11cC1kZXRhaWwtcHJvZHVrLWUxNzU1NTM5NjY2NjkzLnBuZyIsInR5cGUiOiJpbWFnZSJ9"',
    'kr3': 'href="#elementor-action%3Aaction%3Dlightbox%26settings%3DeyJ1cmwiOiJodHRwczpcL1wva2VuY2FuYWluZG9uZXNpYS5jby5pZFwvd3AtY29udGVudFwvdXBsb2Fkc1wvMjAyNVwvMDVcL0RldGFpbC1Qcm9kdWstS1IzLTc2MC1zY2FsZWQtZTE3NTU1Mzk5MDkxOTkucG5nIiwidHlwZSI6ImltYWdlIn0%3D"',
    'kr5': 'href="#elementor-action%3Aaction%3Dlightbox%26settings%3DeyJ1cmwiOiJodHRwczpcL1wva2VuY2FuYWluZG9uZXNpYS5jby5pZFwvd3AtY29udGVudFwvdXBsb2Fkc1wvMjAyNVwvMDVcL0RldGFpbC1wcm9kdWstS1I1LTc1MC1lMTc1NTU0MDA3ODcxMS5wbmciLCJ0eXBlIjoiaW1hZ2UifQ%3D%3D"'
}

for k, v in raw_links.items():
    if 'settings%3D' in v:
        b64 = v.split('settings%3D')[1].split('"')[0]
        # unquote
        b64_unquoted = urllib.parse.unquote(b64)
        decoded = base64.b64decode(b64_unquoted).decode('utf-8')
        data = json.loads(decoded)
        print(f"{k:18} -> {data.get('url')}")
    else:
        print(f"{k:18} -> {v}")
