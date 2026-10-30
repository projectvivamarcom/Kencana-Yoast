# Update detail-produk-dekoratif-pintu-ruangan.vue
with open('frontend/website/pages/detail-produk-dekoratif-pintu-ruangan.vue', 'r', encoding='utf-8') as f:
    c = f.read()

target1 = """    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="isEn ? 'Delivering a minimalist and stylish aesthetic for' : 'Memberikan tampilan yang minimalis dan stylish untuk'"
      :highlight-text="isEn ? 'all types of spaces.' : 'berbagai jenis ruangan.'"
      :show-button="false"
      align="right"
    />"""

replacement1 = """    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="isEn ? 'Delivering a minimalist and stylish aesthetic for' : 'Memberikan tampilan yang minimalis dan stylish untuk'"
      :highlight-text="isEn ? 'all types of spaces.' : 'berbagai jenis ruangan.'"
      :show-button="false"
      align="right"
      bg-position="center left"
      text-max-width-class="max-w-[260px] sm:max-w-[280px]"
    />"""

c_norm = c.replace('\r\n', '\n')
target1_norm = target1.replace('\r\n', '\n')
replacement1_norm = replacement1.replace('\r\n', '\n')

assert target1_norm in c_norm, "Target 1 not found"
c_norm = c_norm.replace(target1_norm, replacement1_norm)

with open('frontend/website/pages/detail-produk-dekoratif-pintu-ruangan.vue', 'w', encoding='utf-8', newline='\n') as f:
    f.write(c_norm)

print("Updated detail-produk-dekoratif-pintu-ruangan.vue")

# Update produk-sub-page-dekoratif-pintu-km.vue
with open('frontend/website/pages/produk-sub-page-dekoratif-pintu-km.vue', 'r', encoding='utf-8') as f:
    c = f.read()

target2 = """    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="isEn ? 'Lightweight Steel Bathroom Doors Strong, Waterproof & Hygienic for' : 'Pintu Kamar Mandi Baja Ringan Kuat, Tahan Air & Higienis untuk'"
      :highlight-text="isEn ? 'Modern Wet Areas.' : 'Area Basah Modern.'"
      :show-button="false"
      align="right"
    />"""

replacement2 = """    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="isEn ? 'Lightweight Steel Bathroom Doors Strong, Waterproof & Hygienic for' : 'Pintu Kamar Mandi Baja Ringan Kuat, Tahan Air & Higienis untuk'"
      :highlight-text="isEn ? 'Modern Wet Areas.' : 'Area Basah Modern.'"
      :show-button="false"
      align="right"
      bg-position="center left"
      text-max-width-class="max-w-[280px] sm:max-w-[300px]"
    />"""

c_norm = c.replace('\r\n', '\n')
target2_norm = target2.replace('\r\n', '\n')
replacement2_norm = replacement2.replace('\r\n', '\n')

assert target2_norm in c_norm, "Target 2 not found"
c_norm = c_norm.replace(target2_norm, replacement2_norm)

with open('frontend/website/pages/produk-sub-page-dekoratif-pintu-km.vue', 'w', encoding='utf-8', newline='\n') as f:
    f.write(c_norm)

print("Updated produk-sub-page-dekoratif-pintu-km.vue")

