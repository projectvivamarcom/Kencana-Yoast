import os
from PIL import Image

src_dir = 'scratch/standard_spring_rangka'

deployments = [
    # Spring Clip
    {
        'names': [
            'spring-clip-detail-cengkraman',
            'spring-clip-detail-pemasangan',
            'spring-clip-detail-tahan-karat'
        ],
        'target_dirs': [
            'frontend/website/public/assets/greenhouse',
            'frontend/website/.output/public/assets/greenhouse',
            'frontend/admin/public/assets/greenhouse',
            'frontend/admin/dist/assets/greenhouse'
        ]
    },
    # Kanal C & Reng
    {
        'names': [
            'showcase-kanal-c-kokoh',
            'showcase-kanal-c-az100',
            'showcase-kanal-c-tahan-karat',
            'showcase-reng-tak-merosot',
            'showcase-reng-az100',
            'showcase-reng-tahan-karat'
        ],
        'target_dirs': [
            'frontend/website/public/assets/struktural',
            'frontend/website/.output/public/assets/struktural',
            'frontend/admin/public/assets/struktural',
            'frontend/admin/dist/assets/struktural'
        ]
    }
]

for dep in deployments:
    valid_dirs = []
    for d in dep['target_dirs']:
        if os.path.exists(os.path.dirname(d)):
            os.makedirs(d, exist_ok=True)
            valid_dirs.append(d)
            
    print('Deploying to valid dirs:', valid_dirs)
    for name in dep['names']:
        src_png = os.path.join(src_dir, f'{name}.png')
        im = Image.open(src_png)
        
        for d in valid_dirs:
            png_out = os.path.join(d, f'{name}.png')
            webp_out = os.path.join(d, f'{name}.webp')
            im.save(png_out, 'PNG')
            im.save(webp_out, 'WEBP', quality=95)
            print(f'  Saved {name} (.png, .webp) to {d}')

print('\nAll Spring Clip & Rangka cards deployed successfully!')
