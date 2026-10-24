import fitz
from PIL import Image
import os
import time

def generate_webp():
    pdf_path = r'frontend/website/assets/katalog/KATALOG KENCANA 2026.pdf'
    output_dir = r'frontend/website/public/katalog'
    os.makedirs(output_dir, exist_ok=True)
    
    doc = fitz.open(pdf_path)
    total_pages = len(doc)
    print(f"Total pages to process: {total_pages}")
    
    start_time = time.time()
    # scale factor: 2.0 (renders 606.6 x 853.2 -> 1214 x 1707)
    matrix = fitz.Matrix(2.0, 2.0)
    
    for i in range(total_pages):
        page_num = i + 1
        page = doc[i]
        pix = page.get_pixmap(matrix=matrix, alpha=False)
        img = Image.frombytes('RGB', [pix.width, pix.height], pix.samples)
        
        webp_path = os.path.join(output_dir, f'page-{page_num}.webp')
        # Save as optimized WebP quality 85 (same spec as original)
        img.save(webp_path, format='WEBP', quality=85, method=6)
        
        # Also save JPG backup if exists
        jpg_path = os.path.join(output_dir, f'page-{page_num}.jpg')
        img.save(jpg_path, format='JPEG', quality=85, optimize=True)
        
        if page_num % 10 == 0 or page_num == total_pages:
            print(f"Processed page {page_num}/{total_pages} ({(time.time()-start_time):.1f}s)")
            
    print(f"All {total_pages} pages successfully updated in {output_dir} in {(time.time()-start_time):.1f}s!")

if __name__ == '__main__':
    generate_webp()
