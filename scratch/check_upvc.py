import glob

for f in glob.glob('frontend/website/**/*upvc*', recursive=True):
    print(f)
