import os
import shutil

src_dir = 'scratch/standard_plafon_decking'

targets = [
    'frontend/website/public/assets/struktural',
    'frontend/website/.output/public/assets/struktural',
    'frontend/admin/public/assets/struktural'
]

files = os.listdir(src_dir)

for target in targets:
    if not os.path.exists(target):
        print(f"Skipping non-existent target: {target}")
        continue
    print(f"Deploying to: {target}")
    count = 0
    for f in files:
        src_path = os.path.join(src_dir, f)
        dst_path = os.path.join(target, f)
        shutil.copy2(src_path, dst_path)
        count += 1
    print(f"  Deployed {count} files to {target}")

print("Deployment of Plafon & Decking cards complete!")
