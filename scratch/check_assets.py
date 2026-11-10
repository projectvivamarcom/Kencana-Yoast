import glob, os

for name in ['ecoclip', 'airclad', 'upvc', 'kr10', 'lengkung']:
    matches = glob.glob(f'frontend/website/public/assets/**/*{name}*', recursive=True)
    print(f'=== {name} ===')
    for m in matches[:5]:
        print(' ', m)
