with open('frontend/website/components/product/pendukung/TalangProductPage.vue', 'r', encoding='utf-8') as f:
    c = f.read()

target = """    <RoofingTechnicalBanner
      :banner-bg="productInfo.technicalBannerBg"
      :banner-text="productInfo.technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />"""

replacement = """    <RoofingTechnicalBanner
      :banner-bg="productInfo.technicalBannerBg"
      :banner-text="productInfo.technicalBannerText"
      align="right"
      bg-position="center left"
      text-max-width-class="max-w-[320px] sm:max-w-[340px]"
      @open-technical-drawing="openTechnicalDrawing"
    />"""

c_norm = c.replace('\r\n', '\n')
target_norm = target.replace('\r\n', '\n')
replacement_norm = replacement.replace('\r\n', '\n')

assert target_norm in c_norm, "Target not found in TalangProductPage.vue"
c_norm = c_norm.replace(target_norm, replacement_norm)

with open('frontend/website/components/product/pendukung/TalangProductPage.vue', 'w', encoding='utf-8', newline='\n') as f:
    f.write(c_norm)

print("Updated TalangProductPage.vue successfully")

