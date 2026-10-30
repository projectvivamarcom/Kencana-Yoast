# 1. Update produk-sub-page-dekoratif-louvre.vue
with open('frontend/website/pages/produk-sub-page-dekoratif-louvre.vue', 'r', encoding='utf-8') as f:
    c = f.read()

target_louvre = """    <LouvreTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      :highlight-text="productData.technicalBannerHighlight"
      @open-technical-drawing="openTechnicalDrawing"
    />"""

replace_louvre = """    <LouvreTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      :highlight-text="productData.technicalBannerHighlight"
      bg-position="center right"
      text-max-width-class="max-w-[320px] sm:max-w-[340px]"
      @open-technical-drawing="openTechnicalDrawing"
    />"""

c_norm = c.replace('\r\n', '\n')
target_louvre_norm = target_louvre.replace('\r\n', '\n')
replace_louvre_norm = replace_louvre.replace('\r\n', '\n')

assert target_louvre_norm in c_norm, "target_louvre not found"
c_norm = c_norm.replace(target_louvre_norm, replace_louvre_norm)

with open('frontend/website/pages/produk-sub-page-dekoratif-louvre.vue', 'w', encoding='utf-8', newline='\n') as f:
    f.write(c_norm)
print("Updated produk-sub-page-dekoratif-louvre.vue")

# 2. Update detail-produk-roofingwailing-atap-ecolip.vue
with open('frontend/website/pages/detail-produk-roofingwailing-atap-ecolip.vue', 'r', encoding='utf-8') as f:
    c = f.read()

target_ecoclip = """    <EcoclipTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />"""

replace_ecoclip = """    <EcoclipTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      bg-position="center right"
      text-max-width-class="max-w-[320px] sm:max-w-[340px]"
      @open-technical-drawing="openTechnicalDrawing"
    />"""

c_norm = c.replace('\r\n', '\n')
target_ecoclip_norm = target_ecoclip.replace('\r\n', '\n')
replace_ecoclip_norm = replace_ecoclip.replace('\r\n', '\n')

assert target_ecoclip_norm in c_norm, "target_ecoclip not found"
c_norm = c_norm.replace(target_ecoclip_norm, replace_ecoclip_norm)

with open('frontend/website/pages/detail-produk-roofingwailing-atap-ecolip.vue', 'w', encoding='utf-8', newline='\n') as f:
    f.write(c_norm)
print("Updated detail-produk-roofingwailing-atap-ecolip.vue")

